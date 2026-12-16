
import os
import logging
import re
import json
import time
import hmac
import base64
import hashlib
import secrets
import httpx
import smtplib

from fastapi.staticfiles import StaticFiles
from pathlib import Path
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from typing import Optional

from cryptography.fernet import Fernet, InvalidToken
from google_auth_oauthlib.flow import Flow
from google.oauth2.credentials import Credentials
from google.oauth2 import id_token
from google.auth.transport.requests import Request as GoogleAuthRequest
from googleapiclient.discovery import build

from dotenv import load_dotenv
from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    Header,
    Query,
    Request,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from sqlalchemy import func, update
from sqlmodel import Session, select
from contextlib import asynccontextmanager

from database import create_db_and_tables, get_session, engine

from models import (
    LessonPlan,
    LessonRequest,
    SchemeOfWork,
    SchemeOfWorkRequest,
    User,
    UserCreate,
    UserLogin,
    UserResponse,
    EmailVerificationToken,
    EmailOTPChallenge,
    PaymentTransaction,
    PaymentCreate,
    PaymentReview,
    Subscription,
    GmailOAuthCredential,
    utc_now,
)

from ai_service import (
    generate_cbc_lesson,
    generate_scheme_of_work,
    generate_curriculum_options,
)
from tie_curriculum import (
    CURRICULUM,
    MAIN_COMPETENCES,
    get_tie_curriculum,
    get_curriculum as get_curriculum_record,
)
# ============================================================
# 1. ENVIRONMENT CONFIGURATION
# ============================================================

load_dotenv()

ADMIN_EMAIL = os.getenv(
    "ADMIN_EMAIL", ""
).strip().lower()

AUTH_SECRET_KEY = os.getenv("AUTH_SECRET_KEY", "").strip()

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", SMTP_USERNAME)
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "").strip()
RESEND_FROM_EMAIL = os.getenv("RESEND_FROM_EMAIL", "").strip()
BACKEND_PUBLIC_URL = os.getenv(
    "BACKEND_PUBLIC_URL", "https" + "://" + "smart-teacher-g748.onrender.com"
).strip().rstrip("/")

# PAT-compatible Gmail API environment configuration.
GOOGLE_OAUTH_CLIENT_ID = (
    os.getenv("GOOGLE_CLIENT_ID", "").strip()
    or os.getenv("GOOGLE_OAUTH_CLIENT_ID", "").strip()
)

GOOGLE_OAUTH_CLIENT_SECRET = (
    os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    or os.getenv("GOOGLE_OAUTH_CLIENT_SECRET", "").strip()
)

GOOGLE_REFRESH_TOKEN = os.getenv(
    "GOOGLE_REFRESH_TOKEN", ""
).strip()

GMAIL_SENDER_EMAIL = os.getenv(
    "GMAIL_SENDER_EMAIL", ""
).strip()

GMAIL_API_CONFIGURED = bool(
    GOOGLE_OAUTH_CLIENT_ID
    and GOOGLE_OAUTH_CLIENT_SECRET
    and GOOGLE_REFRESH_TOKEN
    and GMAIL_SENDER_EMAIL
)

GOOGLE_OAUTH_REDIRECT_URI = os.getenv(
    "GOOGLE_OAUTH_REDIRECT_URI",
    f"{BACKEND_PUBLIC_URL}/auth/google/callback"
).strip()

FRONTEND_PUBLIC_URL = os.getenv(
    "FRONTEND_PUBLIC_URL",
    "https" + "://" + "smartteaching.onrender.com"
).strip().rstrip("/")

GMAIL_SEND_SCOPE = [
    "https" + "://" + "www.googleapis.com/auth/gmail.send",
    "openid",
    "email",
]

if not AUTH_SECRET_KEY:
    raise RuntimeError(
        "AUTH_SECRET_KEY is missing from the .env file."
    )

if not ADMIN_EMAIL:
    raise RuntimeError(
        "ADMIN_EMAIL is missing from the .env file."
    )



# ============================================================
# GMAIL OAUTH SECURITY HELPERS
# ============================================================

def get_gmail_fernet():
    key_material = hashlib.sha256(
        AUTH_SECRET_KEY.encode("utf-8")
    ).digest()

    encryption_key = base64.urlsafe_b64encode(key_material)
    return Fernet(encryption_key)


def encrypt_gmail_refresh_token(refresh_token: str) -> str:
    return get_gmail_fernet().encrypt(
        refresh_token.encode("utf-8")
    ).decode("utf-8")


def decrypt_gmail_refresh_token(encrypted_token: str) -> str:
    try:
        return get_gmail_fernet().decrypt(
            encrypted_token.encode("utf-8")
        ).decode("utf-8")
    except (InvalidToken, ValueError):
        raise RuntimeError(
            "Stored Gmail credentials cannot be decrypted. "
            "Reconnect the administrator Gmail account."
        )


def create_gmail_oauth_state() -> str:
    return encode_token({
        "purpose": "gmail_oauth",
        "nonce": secrets.token_urlsafe(32),
        "iat": int(time.time()),
        "exp": int(time.time()) + 600,
    })


def validate_gmail_oauth_state(state: str) -> dict:
    payload = decode_token(state)

    if payload.get("purpose") != "gmail_oauth":
        raise HTTPException(
            status_code=400,
            detail="Invalid Google authorization state."
        )

    if not payload.get("nonce"):
        raise HTTPException(
            status_code=400,
            detail="Missing Google authorization nonce."
        )

    return payload


# ============================================================
# 2. APPLICATION INITIALIZATION
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    title="Smart Lesson Planner",
    description=(
        "Secure ICT-integrated Tanzanian CBC lesson "
        "and scheme of work generator."
    ),
    version="2.0.0",
    lifespan=lifespan,
)
BASE_DIR = Path(__file__).resolve().parent
app.mount(
    "/static",
    StaticFiles(directory=BASE_DIR / "static"),
    name="static"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https" + "://" + "smartteaching.onrender.com",
        "https" + "://" + "smartteaching.onrender.com",
        "http" + "://" + "127.0.0.1:5173",
        "http" + "://" + "localhost:3000",
        "http" + "://" + "127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)


# ============================================================
# 3. COMMON HELPERS
# ============================================================

def now_utc():
    return datetime.now(timezone.utc)


def normalize_email(email: str) -> str:
    return email.strip().lower()


def valid_email(email: str) -> bool:
    return bool(
        re.match(
            r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
            email
        )
    )


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)

    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100000,
    ).hex()

    return f"{salt}${password_hash}"


def verify_password(
    plain_password: str,
    stored_password: str
) -> bool:

    try:
        salt, stored_hash = stored_password.split("$")

        check_hash = hashlib.pbkdf2_hmac(
            "sha256",
            plain_password.encode("utf-8"),
            salt.encode("utf-8"),
            100000,
        ).hex()

        return secrets.compare_digest(
            check_hash,
            stored_hash
        )

    except (ValueError, AttributeError):
        return False


def hash_activation_token(token: str) -> str:
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()


def hash_otp(email: str, purpose: str, code: str) -> str:
    message = f"{email}:{purpose}:{code}"

    return hmac.new(
        AUTH_SECRET_KEY.encode("utf-8"),
        message.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


# ============================================================
# 4. EMAIL DELIVERY
# ============================================================

def send_email(
    recipient: str,
    subject: str,
    body: str
):
    """
    Send transactional email through Gmail API using
    the PAT-compatible Google OAuth environment variables.
    """

    import urllib.request
    import urllib.parse
    import urllib.error

    if not GMAIL_API_CONFIGURED:
        raise RuntimeError(
            "Gmail API configuration is incomplete. "
            "Check GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, "
            "GOOGLE_REFRESH_TOKEN and GMAIL_SENDER_EMAIL."
        )

    # 1. Exchange refresh token for a Google access token.
    token_url = "https://" + "oauth2.googleapis.com/token"

    token_data = urllib.parse.urlencode({
        "client_id": GOOGLE_OAUTH_CLIENT_ID,
        "client_secret": GOOGLE_OAUTH_CLIENT_SECRET,
        "refresh_token": GOOGLE_REFRESH_TOKEN,
        "grant_type": "refresh_token",
    }).encode("utf-8")

    token_request = urllib.request.Request(
        token_url,
        data=token_data,
        headers={
            "Content-Type": "application/x-www-form-urlencoded"
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(
            token_request, timeout=25
        ) as response:
            token_result = json.loads(
                response.read().decode("utf-8")
            )

    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode(
            "utf-8", errors="replace"
        )
        logging.error(
            "Google OAuth token request failed. HTTP %s: %s",
            exc.code,
            error_body[:500],
        )
        raise RuntimeError(f"Google OAuth failed (HTTP {exc.code}): {error_body[:300]}") from exc

    access_token = token_result.get("access_token")

    if not access_token:
        raise RuntimeError(
            "Google did not provide an access token."
        )

    # 2. Build the email message.
    message = EmailMessage()
    message["From"] = f"Smart Teaching Tools <{GMAIL_SENDER_EMAIL}>"
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body)
    import html as _html, re as _re
    eb = _re.sub(r"(?<!\d)(\d{6})(?!\d)", r"<div style=\"margin:18px 0;padding:14px 20px;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:8px;font-size:28px;font-weight:700;letter-spacing:6px;text-align:center;color:#0f172a;\">\1</div>", _html.escape(body)).replace("\n", "<br>")
    lu = (os.getenv("FRONTEND_PUBLIC_URL", "").strip().rstrip("/") or "https://smartteaching.onrender.com") + "/tcpt_emblem.png"
    hb = f"<div style=\"padding:24px;background:#f8fafc;font-family:sans-serif;\"><div style=\"max-width:480px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:28px;\"><div style=\"text-align:center;margin-bottom:20px;\"><img src=\"{lu}\" alt=\"Smart Teaching Tools\" width=\"64\" height=\"64\" style=\"border-radius:12px;\"><h2 style=\"margin:10px 0 0;color:#0f172a;\">Smart Teaching Tools</h2></div><div style=\"font-size:15px;line-height:1.6;color:#334155;\">{eb}</div></div></div>"
    message.add_alternative(hb, subtype="html")

    encoded_message = base64.urlsafe_b64encode(
        message.as_bytes()
    ).decode("utf-8")

    # 3. Send through Gmail API.
    gmail_url = (
        "https://" + "gmail.googleapis.com/gmail/v1/"
        "users/me/messages/send"
    )

    gmail_payload = json.dumps({
        "raw": encoded_message
    }).encode("utf-8")

    gmail_request = urllib.request.Request(
        gmail_url,
        data=gmail_payload,
        headers={
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(
            gmail_request, timeout=30
        ) as response:
            result = json.loads(
                response.read().decode("utf-8")
            )

        logging.info(
            "Gmail API successfully sent an email. Message ID: %s",
            result.get("id", "unavailable"),
        )
        return result

    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode(
            "utf-8", errors="replace"
        )
        logging.error(
            "Gmail API delivery failed. HTTP %s: %s",
            exc.code,
            error_body[:500],
        )
        raise RuntimeError(f"Gmail API failed (HTTP {exc.code}): {error_body[:300]}") from exc


# 5. EMAIL ACTIVATION
# ============================================================

def create_activation_email(
    user: User,
    session: Session
):
    raw_token = secrets.token_urlsafe(32)

    activation_record = EmailVerificationToken(
        user_id=user.id,
        token_hash=hash_activation_token(raw_token),
        expires_at=now_utc() + timedelta(hours=24),
    )

    session.add(activation_record)
    session.commit()

    activation_link = (
        f"{BACKEND_PUBLIC_URL}/auth/activate"
        f"?token={raw_token}"
    )

    email_body = f"""
Hello {user.full_name},

Welcome to Smart Teaching Tools!

Please activate your account by opening this link:

{activation_link}

This activation link expires in 24 hours.

After activation, sign in using your email and password.
You will then receive your Login OTP code.

If you did not register for Smart Teaching Tools,
you can ignore this email.

Smart Teaching Tools Team
"""

    try:
        send_email(
            user.email,
            "Activate Your Smart Teaching Tools Account",
            email_body,
        )
    except Exception:
        session.delete(activation_record)
        session.commit()
        raise


# ============================================================
# 6. EMAIL OTP CHALLENGES
# ============================================================

def create_otp_challenge(
    user: User,
    purpose: str,
    session: Session,
):
    if purpose not in ("signin", "password_reset"):
        raise ValueError("Invalid OTP purpose.")

    latest = session.exec(
        select(EmailOTPChallenge)
        .where(
            EmailOTPChallenge.user_id == user.id,
            EmailOTPChallenge.purpose == purpose,
            EmailOTPChallenge.used_at.is_(None),
        )
        .order_by(EmailOTPChallenge.created_at.desc())
    ).first()

    if latest:
        created = latest.created_at

        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)

        if now_utc() - created < timedelta(seconds=60):
            raise HTTPException(
                status_code=429,
                detail="Please wait 60 seconds before requesting another code.",
            )

        latest.used_at = now_utc()
        session.add(latest)
        session.commit()

    code = f"{secrets.randbelow(1000000):06d}"

    challenge = EmailOTPChallenge(
        user_id=user.id,
        email=user.email,
        purpose=purpose,
        code_hash=hash_otp(
            user.email,
            purpose,
            code
        ),
        expires_at=now_utc() + timedelta(minutes=5),
        attempts=0,
        max_attempts=5,
    )

    session.add(challenge)
    session.commit()

    subject = (
        "Your Login OTP Code - Smart Teaching Tools"
        if purpose == "signin"
        else "Your Password Reset Token - Smart Teaching Tools"
    )

    email_heading = (
        "Your Login OTP code is:"
        if purpose == "signin"
        else "Your Password Reset Token is:"
    )

    body = f"""
Hello {user.full_name},

{email_heading}

{code}

This code expires in 5 minutes and can only be used once.

You have a maximum of 5 verification attempts.

If you did not request this code, please ignore this email.

Smart Teaching Tools Team
"""

    try:
        send_email(user.email, subject, body)

    except Exception:
        challenge.used_at = now_utc()
        session.add(challenge)
        session.commit()
        raise


def verify_otp_code(
    email: str,
    code: str,
    purpose: str,
    session: Session,
):
    user = session.exec(
        select(User).where(User.email == email)
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification code.",
        )

    challenge = session.exec(
        select(EmailOTPChallenge)
        .where(
            EmailOTPChallenge.user_id == user.id,
            EmailOTPChallenge.purpose == purpose,
            EmailOTPChallenge.used_at.is_(None),
        )
        .order_by(EmailOTPChallenge.created_at.desc())
    ).first()

    if not challenge:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification code.",
        )

    if challenge.expires_at <= now_utc():
        challenge.used_at = now_utc()
        session.add(challenge)
        session.commit()

        raise HTTPException(
            status_code=400,
            detail="Verification code has expired.",
        )

    if challenge.attempts >= challenge.max_attempts:
        challenge.used_at = now_utc()
        session.add(challenge)
        session.commit()

        raise HTTPException(
            status_code=429,
            detail="Maximum verification attempts exceeded.",
        )

    expected_hash = hash_otp(
        email,
        purpose,
        code.strip()
    )

    if not secrets.compare_digest(
        challenge.code_hash,
        expected_hash
    ):
        challenge.attempts += 1

        if challenge.attempts >= challenge.max_attempts:
            challenge.used_at = now_utc()

        session.add(challenge)
        session.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid verification code.",
        )

    challenge.used_at = now_utc()
    session.add(challenge)
    session.commit()

    return user


# ============================================================
# 7. SECURE BEARER TOKEN AUTHENTICATION
# ============================================================

def encode_token(payload: dict) -> str:
    raw = json.dumps(
        payload,
        separators=(",", ":")
    ).encode("utf-8")

    encoded = base64.urlsafe_b64encode(
        raw
    ).decode("utf-8").rstrip("=")

    signature = hmac.new(
        AUTH_SECRET_KEY.encode("utf-8"),
        encoded.encode("utf-8"),
        hashlib.sha256,
    ).digest()

    signature_encoded = base64.urlsafe_b64encode(
        signature
    ).decode("utf-8").rstrip("=")

    return f"{encoded}.{signature_encoded}"


def create_access_token(
    user: User,
    remember_me: bool = False
) -> str:
    issued_at = int(time.time())

    # 30 days when Remember Me is selected.
    # 12 hours for a normal session.
    token_duration = (
        30 * 24 * 60 * 60
        if remember_me
        else 12 * 60 * 60
    )

    payload = {
        "sub": user.id,
        "email": user.email,
        "iat": issued_at,
        "exp": issued_at + token_duration,
    }

    return encode_token(payload)


def decode_token(token: str) -> dict:
    try:
        encoded, signature_encoded = token.split(".")

        expected_signature = hmac.new(
            AUTH_SECRET_KEY.encode("utf-8"),
            encoded.encode("utf-8"),
            hashlib.sha256,
        ).digest()

        supplied_signature = base64.urlsafe_b64decode(
            signature_encoded + "=" * (-len(signature_encoded) % 4)
        )

        if not secrets.compare_digest(
            expected_signature,
            supplied_signature
        ):
            raise ValueError("Invalid signature")

        raw = base64.urlsafe_b64decode(
            encoded + "=" * (-len(encoded) % 4)
        )

        payload = json.loads(raw.decode("utf-8"))

        if int(payload.get("exp", 0)) <= int(time.time()):
            raise ValueError("Expired token")

        return payload

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Your session is invalid or has expired. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    session: Session = Depends(get_session),
):
    if not credentials:
        raise HTTPException(
            status_code=401,
            detail="Authentication required.",
        )

    payload = decode_token(credentials.credentials)

    user = session.get(User, int(payload["sub"]))

    if not user or not user.email_verified:
        raise HTTPException(
            status_code=401,
            detail="Account not found or email not verified.",
        )

    return user


def require_admin(
    current_user: User = Depends(get_current_user),
):
    if normalize_email(current_user.email) != ADMIN_EMAIL:
        raise HTTPException(
            status_code=403,
            detail="Administrator access required.",
        )

    return current_user



# ============================================================
# GMAIL OAUTH CONNECTION
# ============================================================

def create_google_oauth_flow(state=None):
    if not GOOGLE_OAUTH_CLIENT_ID or not GOOGLE_OAUTH_CLIENT_SECRET:
        raise HTTPException(
            status_code=503,
            detail="Google OAuth credentials are not configured."
        )

    client_config = {
        "web": {
            "client_id": GOOGLE_OAUTH_CLIENT_ID,
            "client_secret": GOOGLE_OAUTH_CLIENT_SECRET,
            "auth_uri": "https" + "://" + "accounts.google.com/o/oauth2/auth",
            "token_uri": "https" + "://" + "oauth2.googleapis.com/token",
            "redirect_uris": [GOOGLE_OAUTH_REDIRECT_URI],
        }
    }

    flow = Flow.from_client_config(
        client_config,
        scopes=GMAIL_SEND_SCOPE,
        state=state,
    )
    flow.redirect_uri = GOOGLE_OAUTH_REDIRECT_URI
    return flow


@app.get("/admin/gmail/connect")
def start_gmail_connection(
    admin: User = Depends(require_admin),
):
    flow = create_google_oauth_flow(
        state=create_gmail_oauth_state()
    )

    authorization_url, _ = flow.authorization_url(
        access_type="offline",
        prompt="consent",
        include_granted_scopes="true",
    )

    return {"authorization_url": authorization_url}


@app.get("/auth/google/callback")
def google_gmail_callback(
    request: Request,
    session: Session = Depends(get_session),
):
    google_error = request.query_params.get("error")
    if google_error:
        return RedirectResponse(
            url=f"{FRONTEND_PUBLIC_URL}/?gmail_error=authorization_denied",
            status_code=302,
        )

    code = request.query_params.get("code")
    state = request.query_params.get("state")

    if not code or not state:
        return RedirectResponse(
            url=f"{FRONTEND_PUBLIC_URL}/?gmail_error=invalid_callback",
            status_code=302,
        )

    try:
        validate_gmail_oauth_state(state)

        flow = create_google_oauth_flow(state=state)
        flow.fetch_token(code=code)

        credentials = flow.credentials

        if not credentials.refresh_token:
            raise RuntimeError("Google did not return a refresh token.")

        if not credentials.id_token:
            raise RuntimeError("Google did not return account identity.")

        identity = id_token.verify_oauth2_token(
            credentials.id_token,
            GoogleAuthRequest(),
            GOOGLE_OAUTH_CLIENT_ID,
        )

        sender_email = normalize_email(identity.get("email", ""))

        if not sender_email or not identity.get("email_verified"):
            raise RuntimeError("Google account email is not verified.")

        encrypted_token = encrypt_gmail_refresh_token(
            credentials.refresh_token
        )

        saved_credential = session.get(GmailOAuthCredential, 1)

        if saved_credential:
            saved_credential.sender_email = sender_email
            saved_credential.encrypted_refresh_token = encrypted_token
            saved_credential.updated_at = utc_now()
        else:
            saved_credential = GmailOAuthCredential(
                id=1,
                sender_email=sender_email,
                encrypted_refresh_token=encrypted_token,
            )
            session.add(saved_credential)

        session.commit()

        return RedirectResponse(
            url=f"{FRONTEND_PUBLIC_URL}/?gmail_connected=1",
            status_code=302,
        )

    except Exception as exc:
        session.rollback()
        logging.error(
            "Gmail OAuth callback failed (%s)",
            type(exc).__name__,
        )
        return RedirectResponse(
            url=f"{FRONTEND_PUBLIC_URL}/?gmail_error=connection_failed",
            status_code=302,
        )


@app.get("/admin/gmail/status")
def get_gmail_connection_status(
    admin: User = Depends(require_admin),
    session: Session = Depends(get_session),
):
    credential = session.get(GmailOAuthCredential, 1)

    if not credential:
        return {
            "connected": False,
            "sender_email": None,
        }

    return {
        "connected": True,
        "sender_email": credential.sender_email,
    }


# ============================================================
# 8. AUTHENTICATION REQUEST SCHEMAS
# ============================================================

class OTPVerifyRequest(BaseModel):
    email: str
    code: str = Field(min_length=6, max_length=6)
    remember_me: bool = False


class EmailOnlyRequest(BaseModel):
    email: str


class PasswordResetRequest(BaseModel):
    email: str
    code: str = Field(min_length=6, max_length=6)
    new_password: str = Field(min_length=8, max_length=128)


# ============================================================
# 9. ROOT AND HEALTH ENDPOINT
# ============================================================

@app.get("/")
def read_root():
    return {
        "status": "Online",
        "application": "Smart Lesson Planner",
        "database": "PostgreSQL",
        "ai_engine": "Gemini",
        "version": "2.0.0",
    }


@app.get("/health/")
def health_check():
    return {
        "status": "healthy",
        "timestamp": now_utc().isoformat(),
    }

@app.get("/curriculum/computer-science/")
def get_computer_science_curriculum(
    class_name: str = Query(...)
):
    """
    Return verified TIE Computer Science curriculum
    entries for Forms I-IV.
    """

    entries = get_tie_curriculum(class_name)

    if not entries:
        raise HTTPException(
            status_code=404,
            detail="No verified Computer Science curriculum found for this class.",
        )

    return {
        "subject": "Computer Science",
        "class_name": class_name,
        "main_competences": MAIN_COMPETENCES,
        "entries": entries,
    }


class CurriculumOptionsRequest(BaseModel):
    level: str
    class_name: str
    subject: str


# Cache generated options during this backend process so that
# changing away and back to the same selection does not repeat
# the Gemini request.
CURRICULUM_OPTIONS_CACHE = {}


@app.post("/curriculum-options/")
def get_dynamic_curriculum_options(request: CurriculumOptionsRequest):
    level = request.level.strip()
    class_name = request.class_name.strip()
    subject = request.subject.strip()

    if not level or not class_name or not subject:
        raise HTTPException(
            status_code=422,
            detail="Select an education level, class and subject.",
        )

    # Always prefer an existing registered official curriculum.
    record = get_curriculum_record(
        level=level,
        class_name=class_name,
        subject=subject,
    )

    if record:
        return {
            **record,
            "source_type": "verified",
        }

    cache_key = (
        level.casefold(),
        class_name.casefold(),
        subject.casefold(),
    )

    if cache_key in CURRICULUM_OPTIONS_CACHE:
        return CURRICULUM_OPTIONS_CACHE[cache_key]

    try:
        generated = generate_curriculum_options(
            level=level,
            class_name=class_name,
            subject=subject,
        )

        result = {
            "level": level,
            "class_name": class_name,
            "subject": subject,
            "main_competences": generated["main_competences"],
            "entries": generated["entries"],
            "source_type": "ai_suggested",
            "verification_status": "not_verified",
        }

        CURRICULUM_OPTIONS_CACHE[cache_key] = result
        return result

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=(
                "Curriculum options could not be prepared. "
                "Please try again. "
                f"{str(error)}"
            ),
        )

@app.get("/curriculum/")
def get_curriculum_endpoint(
    level: str = Query(...),
    class_name: str = Query(...),
    subject: str = Query(...),
):
    """
    Return verified curriculum for a selected education level,
    class and subject.
    """

    record = get_curriculum_record(
        level=level,
        class_name=class_name,
        subject=subject,
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail=(
                "No verified curriculum dataset is available "
                "for the selected level, class and subject."
            ),
        )

    return record
# ============================================================
# 10. USER REGISTRATION
# ============================================================

@app.post("/register/")
def register_user(
    user_data: UserCreate,
    session: Session = Depends(get_session),
):
    email = normalize_email(user_data.email)

    if not valid_email(email):
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid email address.",
        )

    if len(user_data.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters.",
        )

    if not user_data.full_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Full name is required.",
        )

    existing_user = session.exec(
        select(User).where(User.email == email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists. Please sign in or request account activation.",
        )

    assigned_role = (
        "admin"
        if email == ADMIN_EMAIL
        else "teacher"
    )

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=email,
        school=(
            user_data.school.strip()
            if user_data.school
            else None
        ),
        hashed_password=hash_password(
            user_data.password
        ),
        email_verified=False,
        role=assigned_role,
        plan_tier="free",
        lesson_plan_credits=0,
        scheme_credits=0,
    )

    try:
        session.add(new_user)
        session.commit()
        session.refresh(new_user)


    except HTTPException:
        session.rollback()
        raise

    except Exception:
        session.rollback()
        raise HTTPException(
            status_code=500,
            detail=(
                "Your registration could not be completed. "
                "Please try again."
            ),
        )

    try:
        create_activation_email(new_user, session)
    except Exception:
        raise HTTPException(
            status_code=500,
            detail=(
                "Your account was created, but the activation email "
                "could not be sent. Please use Resend activation email "
                "on the sign-in screen."
            ),
        )

    return {
        "success": True,
        "message": (
            "Your account has been created. Please check your email "
            "and activate your account before signing in."
        ),
        "email": new_user.email,
        "email_verified": False,
    }


# ============================================================
# 11. EMAIL ACCOUNT ACTIVATION
# ============================================================

@app.get("/auth/activate")
def activate_account(
    token: str = Query(...),
    session: Session = Depends(get_session),
):
    if not token:
        raise HTTPException(
            status_code=400,
            detail="Activation token is required.",
        )

    token_hash = hash_activation_token(token)

    activation = session.exec(
        select(EmailVerificationToken).where(
            EmailVerificationToken.token_hash == token_hash
        )
    ).first()

    if not activation:
        raise HTTPException(
            status_code=400,
            detail="Invalid activation link.",
        )

    if activation.used_at is not None:
        raise HTTPException(
            status_code=400,
            detail="This activation link has already been used.",
        )

    if activation.expires_at <= now_utc():
        raise HTTPException(
            status_code=400,
            detail="Activation link has expired. Request a new activation email.",
        )

    user = session.get(
        User,
        activation.user_id
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Account not found.",
        )

    user.email_verified = True
    activation.used_at = now_utc()

    session.add(user)
    session.add(activation)
    session.commit()

    from fastapi.responses import HTMLResponse
    logo = f"{FRONTEND_PUBLIC_URL}/tcpt_emblem.png"
    html_page = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Account Activated - Smart Teaching Tools</title>
</head>
<body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;">
  <div style="max-width:440px;width:100%;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:36px 28px;text-align:center;box-shadow:0 4px 20px rgba(15,23,42,0.06);">
    <img src="{logo}" alt="Smart Teaching Tools" width="56" height="56" style="border-radius:12px;margin-bottom:16px;">
    <div style="width:64px;height:64px;margin:0 auto 16px;background:#dcfce7;border-radius:50%;display:flex;align-items:center;justify-content:center;">
      <span style="color:#16a34a;font-size:34px;font-weight:700;line-height:1;">&#10003;</span>
    </div>
    <h1 style="margin:0 0 10px;font-size:22px;color:#0f172a;">Account Activated Successfully!</h1>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#475569;">
      Your Smart Teaching Tools account (<strong>{user.email}</strong>) is now active. You can sign in using your email and password to receive Your Login OTP code.
    </p>
    <a href="{FRONTEND_PUBLIC_URL}" style="display:inline-block;background:#16a34a;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 28px;border-radius:8px;">
      Continue to Sign In
    </a>
  </div>
</body>
</html>'''
    return HTMLResponse(content=html_page, status_code=200)


# ============================================================
# 12. RESEND ACCOUNT ACTIVATION EMAIL
# ============================================================

@app.post("/auth/resend-activation")
def resend_activation(
    request: EmailOnlyRequest,
    session: Session = Depends(get_session),
):
    email = normalize_email(request.email)

    user = session.exec(
        select(User).where(User.email == email)
    ).first()

    # Generic response avoids revealing account information.
    generic_message = (
        "If an unverified account exists for this email, "
        "an activation email will be sent."
    )

    if not user or user.email_verified:
        return {
            "success": True,
            "message": generic_message,
        }

    try:
        create_activation_email(
            user,
            session
        )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to send activation email. Please try again later.",
        )

    return {
        "success": True,
        "message": generic_message,
    }


# ============================================================
# 13. PASSWORD SIGN-IN - FIRST AUTHENTICATION STEP
# ============================================================

@app.post("/login/")
def login_user(
    credentials: UserLogin,
    session: Session = Depends(get_session),
):
    email = normalize_email(credentials.email)

    user = session.exec(
        select(User).where(User.email == email)
    ).first()

    if not user or not verify_password(
        credentials.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    if not user.email_verified:
        raise HTTPException(
            status_code=403,
            detail=(
                "Your account is not activated. Please open the "
                "activation link sent to your email, or request "
                "a new activation email."
            ),
        )

    try:
        create_otp_challenge(user, "signin", session)
    except HTTPException:
        raise
    except Exception as exc:
        logging.exception("OTP email delivery failed")
        raise HTTPException(
            status_code=400,
            detail=f"Unable to send your sign-in code: {exc}",
        )

    return {
        "success": True,
        "requires_otp": True,
        "email": user.email,
        "message": (
            "A six-digit sign-in code has been sent to your email."
        ),
    }


# 14. VERIFY SIGN-IN OTP - SECOND AUTHENTICATION STEP
# ============================================================

@app.post("/auth/verify-otp")
def verify_signin_otp(
    request: OTPVerifyRequest,
    session: Session = Depends(get_session),
):
    email = normalize_email(request.email)

    if not valid_email(email):
        raise HTTPException(
            status_code=400,
            detail="Invalid email address.",
        )

    user = verify_otp_code(
        email,
        request.code,
        "signin",
        session
    )

    if not user.email_verified:
        raise HTTPException(
            status_code=403,
            detail="Your email address has not been verified.",
        )

    access_token = create_access_token(
        user,
        remember_me=request.remember_me
    )

    return {
        "success": True,
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse.model_validate(user),
        "message": "Sign-in successful.",
    }

# ============================================================
# 15. RESEND SIGN-IN OTP
# ============================================================

@app.post("/auth/resend-otp")
def resend_signin_otp(
    request: EmailOnlyRequest,
    session: Session = Depends(get_session),
):
    email = normalize_email(request.email)

    user = session.exec(
        select(User).where(User.email == email)
    ).first()

    if not user or not user.email_verified:
        raise HTTPException(
            status_code=400,
            detail="Unable to resend verification code.",
        )

    try:
        create_otp_challenge(
            user,
            "signin",
            session
        )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to send a new verification code.",
        )

    return {
        "success": True,
        "message": (
            "A new verification code has been sent "
            "to your email."
        ),
    }


# ============================================================
# 16. FORGOT PASSWORD - REQUEST OTP
# ============================================================

@app.post("/auth/forgot-password")
def forgot_password(
    request: EmailOnlyRequest,
    session: Session = Depends(get_session),
):
    email = normalize_email(request.email)

    generic_message = (
        "If a verified account exists for this email, "
        "a password reset code will be sent."
    )

    user = session.exec(
        select(User).where(User.email == email)
    ).first()

    if not user or not user.email_verified:
        return {
            "success": True,
            "message": generic_message,
        }

    try:
        create_otp_challenge(
            user,
            "password_reset",
            session
        )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to send password reset code.",
        )

    return {
        "success": True,
        "message": generic_message,
    }


# ============================================================
# 17. RESET PASSWORD USING EMAIL OTP
# ============================================================

@app.post("/auth/reset-password")
def reset_password(
    request: PasswordResetRequest,
    session: Session = Depends(get_session),
):
    email = normalize_email(request.email)

    if not valid_email(email):
        raise HTTPException(
            status_code=400,
            detail="Invalid email address.",
        )

    if len(request.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="New password must contain at least 8 characters.",
        )

    user = verify_otp_code(
        email,
        request.code,
        "password_reset",
        session
    )

    user.hashed_password = hash_password(
        request.new_password
    )

    session.add(user)
    session.commit()

    return {
        "success": True,
        "message": (
            "Your password has been changed successfully. "
            "You can now sign in using your new password."
        ),
    }

# ============================================================
# 18. SUBSCRIPTION AND CREDIT HELPERS
# ============================================================

def has_active_subscription(user: User) -> bool:
    expiry = user.subscription_expires_at

    if not expiry:
        return False

    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=timezone.utc)

    return expiry > now_utc()


def check_generation_access(
    user: User,
    product_type: str,
):
    if has_active_subscription(user):
        return True

    if product_type == "lesson_plan":
        credits = user.lesson_plan_credits

    elif product_type == "scheme_of_work":
        credits = user.scheme_credits

    else:
        raise ValueError("Unknown product type.")

    if credits <= 0:
        raise HTTPException(
            status_code=402,
            detail=(
                "You do not have enough credits. "
                "Please purchase credits or an unlimited subscription."
            ),
        )

    return False


def dump_ai_model(value):
    if hasattr(value, "model_dump"):
        return value.model_dump()

    if hasattr(value, "dict"):
        return value.dict()

    return value


# ============================================================
# 19. ACCOUNT USAGE AND CREDIT BALANCE
# ============================================================

@app.get("/account/usage")
def get_account_usage(
    current_user: User = Depends(get_current_user),
):
    return {
        "user_id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "plan_tier": current_user.plan_tier,
        "lesson_plan_credits": current_user.lesson_plan_credits,
        "scheme_credits": current_user.scheme_credits,
        "unlimited_subscription": has_active_subscription(
            current_user
        ),
        "subscription_started_at": (
            current_user.subscription_started_at
        ),
        "subscription_expires_at": (
            current_user.subscription_expires_at
        ),
    }


# ============================================================
# 20. GENERATE CBC LESSON PLAN
# ============================================================

@app.post(
    "/generate-lesson/",
    response_model=LessonPlan
)
def create_ai_lesson(
    request: LessonRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    # The authenticated account determines ownership.
    # Never trust a user_id supplied by the frontend.

    unlimited = check_generation_access(
        current_user,
        "lesson_plan"
    )

    try:
        from ai_service import calculate_end_time

        # Older frontend versions may not provide a start time.
        # Use a sensible default for the AI generator.
        effective_start_time = (
            request.start_time or "08:00"
        )

        effective_request = request.model_copy(
            update={
                "start_time": effective_start_time
            }
        )

        calculated_end_time = calculate_end_time(
            effective_start_time,
            request.duration
        )

        ai_content = generate_cbc_lesson(
            effective_request
        )

        new_lesson = LessonPlan(
            user_id=current_user.id,

            teacher_name=request.teacher_name,
            school=request.school,
            date=request.date,
            subject=request.subject,
            class_name=request.class_name,

            level=request.level,
            duration=request.duration,
            start_time=effective_start_time,
            end_time=calculated_end_time,

            registered_boys=request.registered_boys,
            registered_girls=request.registered_girls,
            present_boys=request.present_boys,
            present_girls=request.present_girls,

            main_competence=request.main_competence,
            specific_competence=request.specific_competence,
            main_activity=request.main_activity,
            specific_activity=request.specific_activity,
            teaching_activities=request.teaching_activities,

            t_learning_materials=ai_content.t_learning_materials,
            references=ai_content.references,

            tpack_ict_activities=dump_ai_model(
                ai_content.tpack_ict_activities
            ),

            lesson_stages=[
                dump_ai_model(stage)
                for stage in ai_content.lesson_stages
            ],
        )

        # Deduct one credit only after successful generation.
        # The database update prevents two concurrent requests
        # from spending the same final credit.

        if not unlimited:
            credit_result = session.exec(
                update(User)
                .where(
                    User.id == current_user.id,
                    User.lesson_plan_credits > 0,
                )
                .values(
                    lesson_plan_credits=(
                        User.lesson_plan_credits - 1
                    )
                )
            )

            if credit_result.rowcount != 1:
                session.rollback()

                raise HTTPException(
                    status_code=402,
                    detail=(
                        "Your lesson plan credits have been used. "
                        "Please purchase more credits."
                    ),
                )

        session.add(new_lesson)
        session.commit()
        session.refresh(new_lesson)

        return new_lesson

    except HTTPException:
        session.rollback()
        raise

    except Exception as exc:
        session.rollback()

        print(
            "LESSON GENERATION ERROR:",
            str(exc)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Lesson plan generation failed. "
                "Your credits have not been deducted. "
                "Please try again."
            ),
        )


# ============================================================
# 21. GET AUTHENTICATED USER'S LESSON HISTORY
# ============================================================

@app.get(
    "/lessons/",
    response_model=list[LessonPlan]
)
def get_all_lessons(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    lessons = session.exec(
        select(LessonPlan)
        .where(
            LessonPlan.user_id == current_user.id
        )
        .order_by(
            LessonPlan.created_at.desc()
        )
    ).all()

    return lessons


# ============================================================
# 22. DELETE AUTHENTICATED USER'S LESSON
# ============================================================

@app.delete("/lessons/{lesson_id}")
def delete_lesson(
    lesson_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    lesson = session.get(
        LessonPlan,
        lesson_id
    )

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson plan not found.",
        )

    if lesson.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot delete another user's lesson plan.",
        )

    session.delete(lesson)
    session.commit()

    return {
        "success": True,
        "message": "Lesson plan deleted successfully.",
    }


# ============================================================
# 23. GENERATE SCHEME OF WORK
# ============================================================

@app.post(
    "/generate-scheme/",
    response_model=SchemeOfWork
)
def create_scheme_of_work(
    request: SchemeOfWorkRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    unlimited = check_generation_access(
        current_user,
        "scheme_of_work"
    )

    try:
        generated_content = generate_scheme_of_work(
            request
        )

        weekly_plan = [
            dump_ai_model(week)
            for week in generated_content.weekly_plan
        ]

        new_scheme = SchemeOfWork(
            user_id=current_user.id,

            teacher_name=request.teacher_name,
            school=request.school,
            level=request.level,
            class_name=request.class_name,
            subject=request.subject,

            academic_year=request.academic_year,
            term=request.term,
            start_date=request.start_date,
            end_date=request.end_date,

            weekly_plan=weekly_plan,
            references=generated_content.references,
            status="completed",
        )

        if not unlimited:
            credit_result = session.exec(
                update(User)
                .where(
                    User.id == current_user.id,
                    User.scheme_credits > 0,
                )
                .values(
                    scheme_credits=(
                        User.scheme_credits - 1
                    )
                )
            )

            if credit_result.rowcount != 1:
                session.rollback()

                raise HTTPException(
                    status_code=402,
                    detail=(
                        "Your Scheme of Work credits have been used. "
                        "Please purchase more credits."
                    ),
                )

        session.add(new_scheme)
        session.commit()
        session.refresh(new_scheme)

        return new_scheme

    except HTTPException:
        session.rollback()
        raise

    except Exception as exc:
        session.rollback()

        print(
            "SCHEME GENERATION ERROR:",
            str(exc)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Scheme of Work generation failed. "
                "Your credits have not been deducted. "
                "Please try again."
            ),
        )


# ============================================================
# 24. GET AUTHENTICATED USER'S SCHEME HISTORY
# ============================================================

@app.get(
    "/schemes/",
    response_model=list[SchemeOfWork]
)
def get_all_schemes(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    schemes = session.exec(
        select(SchemeOfWork)
        .where(
            SchemeOfWork.user_id == current_user.id
        )
        .order_by(
            SchemeOfWork.created_at.desc()
        )
    ).all()

    return schemes


# ============================================================
# 25. DELETE AUTHENTICATED USER'S SCHEME
# ============================================================

@app.delete("/schemes/{scheme_id}")
def delete_scheme(
    scheme_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    scheme = session.get(
        SchemeOfWork,
        scheme_id
    )

    if not scheme:
        raise HTTPException(
            status_code=404,
            detail="Scheme of Work not found.",
        )

    if scheme.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot delete another user's Scheme of Work.",
        )

    session.delete(scheme)
    session.commit()

    return {
        "success": True,
        "message": "Scheme of Work deleted successfully.",
    }

# ============================================================
# 26. SELCOM PAYMENT CONFIGURATION
# ============================================================

SELCOM_TILL_NUMBER = "70101315"
SELCOM_MERCHANT_NAME = "Godfrey Mwanache"

PRODUCT_PRICES = {
    "lesson_plan": 500,
    "scheme_of_work": 1000,
    "unlimited_30_days": 10000,
}


# ============================================================
# 27. ADMIN CREDIT ADJUSTMENT SCHEMA
# ============================================================

class AdminCreditAdjustment(BaseModel):
    user_id: int
    product_type: str
    credits: int = Field(ge=1, le=10000)
    admin_note: Optional[str] = Field(
        default=None,
        max_length=500
    )


# ============================================================
# 28. PAYMENT INSTRUCTIONS
# ============================================================

@app.get("/payments/instructions")
def get_payment_instructions(
    current_user: User = Depends(get_current_user),
):
    return {
        "merchant_name": SELCOM_MERCHANT_NAME,
        "till_number": SELCOM_TILL_NUMBER,
        "payment_method": "Selcom Lipa Namba",
        "qr_image_url": "/static/selcom_qr.jpg",
        "products": [
            {
                "product_type": "lesson_plan",
                "name": "One Lesson Plan",
                "amount_tzs": 500,
            },
            {
                "product_type": "scheme_of_work",
                "name": "One Scheme of Work",
                "amount_tzs": 1000,
            },
            {
                "product_type": "unlimited_30_days",
                "name": "Unlimited Subscription - 30 Days",
                "amount_tzs": 10000,
            },
        ],
        "instructions": [
            "Select the product you want to purchase.",
            "Pay the exact amount using the Selcom Lipa Namba.",
            "Use the merchant name shown above to confirm the recipient.",
            "Copy your payment transaction reference.",
            "Submit the reference through Smart Lesson Planner.",
            "Wait for administrator verification and approval.",
        ],
    }


# ============================================================
# 29. SUBMIT PAYMENT FOR ADMINISTRATOR VERIFICATION
# ============================================================

@app.post("/payments/submit")
def submit_payment(
    payment_data: PaymentCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    product_type = payment_data.product_type.strip().lower()

    if product_type not in PRODUCT_PRICES:
        raise HTTPException(
            status_code=400,
            detail="Invalid payment product.",
        )

    transaction_reference = (
        payment_data.transaction_reference.strip().upper()
    )

    if len(transaction_reference) < 3:
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid transaction reference.",
        )

    # Reject duplicate references across all accounts.
    # This is an application-level check; the database's
    # existing ordinary index is preserved.

    existing_payment = session.exec(
        select(PaymentTransaction).where(
            func.lower(
                func.trim(
                    PaymentTransaction.transaction_reference
                )
            ) == transaction_reference.lower()
        )
    ).first()

    if existing_payment:
        raise HTTPException(
            status_code=409,
            detail=(
                "This transaction reference has already been submitted."
            ),
        )

    new_payment = PaymentTransaction(
        user_id=current_user.id,
        product_type=product_type,
        amount_tzs=PRODUCT_PRICES[product_type],
        transaction_reference=transaction_reference,
        status="pending",
    )

    try:
        session.add(new_payment)
        session.commit()
        session.refresh(new_payment)

    except Exception:
        session.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to submit your payment. Please try again.",
        )

    return {
        "success": True,
        "message": (
            "Payment submitted successfully. "
            "Your transaction is awaiting administrator verification."
        ),
        "payment": new_payment,
    }


# ============================================================
# 30. USER PAYMENT HISTORY
# ============================================================

@app.get("/payments/my")
def get_my_payments(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    payments = session.exec(
        select(PaymentTransaction)
        .where(
            PaymentTransaction.user_id == current_user.id
        )
        .order_by(
            PaymentTransaction.created_at.desc()
        )
    ).all()

    return payments


# ============================================================
# 31. ADMINISTRATOR DASHBOARD SUMMARY
# ============================================================

@app.get("/admin/dashboard")
def admin_dashboard(
    session: Session = Depends(get_session),
    admin: User = Depends(require_admin),
):
    total_users = len(
        session.exec(select(User)).all()
    )

    total_lessons = len(
        session.exec(select(LessonPlan.id)).all()
    )

    total_schemes = len(
        session.exec(select(SchemeOfWork.id)).all()
    )

    pending_payments = session.exec(
        select(PaymentTransaction).where(
            PaymentTransaction.status == "pending"
        )
    ).all()

    approved_payments = session.exec(
        select(PaymentTransaction).where(
            PaymentTransaction.status == "approved"
        )
    ).all()

    rejected_payments = session.exec(
        select(PaymentTransaction).where(
            PaymentTransaction.status == "rejected"
        )
    ).all()

    pending_amount = sum(
        payment.amount_tzs
        for payment in pending_payments
    )

    approved_amount = sum(
        payment.amount_tzs
        for payment in approved_payments
    )

    return {
        "administrator": admin.email,
        "total_users": total_users,
        "total_lessons": total_lessons,
        "total_schemes": total_schemes,
        "total_payments": (
            len(pending_payments)
            + len(approved_payments)
            + len(rejected_payments)
        ),
        "pending_payments": len(pending_payments),
        "approved_payments": len(approved_payments),
        "rejected_payments": len(rejected_payments),
        "pending_amount": pending_amount,
        "pending_amount_tzs": pending_amount,
        "approved_amount_tzs": approved_amount,
    }


# 32. ADMINISTRATOR - VIEW ALL PAYMENTS
# ============================================================

@app.get("/admin/payments")
def admin_get_payments(
    status: Optional[str] = Query(
        default=None,
        pattern="^(pending|approved|rejected)$"
    ),
    session: Session = Depends(get_session),
    admin: User = Depends(require_admin),
):
    statement = select(PaymentTransaction).order_by(
        PaymentTransaction.created_at.desc()
    )

    if status:
        statement = statement.where(
            PaymentTransaction.status == status
        )

    payments = session.exec(statement).all()

    results = []

    for payment in payments:
        user = session.get(
            User,
            payment.user_id
        )

        results.append({
            "id": payment.id,
            "user_id": payment.user_id,
            "user_name": (
                user.full_name if user else "Unknown user"
            ),
            "user_email": (
                user.email if user else "Unknown email"
            ),
            "product_type": payment.product_type,
            "amount_tzs": payment.amount_tzs,
            "transaction_reference": payment.transaction_reference,
            "status": payment.status,
            "reviewed_by": payment.reviewed_by,
            "reviewed_at": payment.reviewed_at,
            "admin_note": payment.admin_note,
            "created_at": payment.created_at,
        })

    return results


# ============================================================
# 33. ADMINISTRATOR - APPROVE OR REJECT PAYMENT
# ============================================================

@app.post("/admin/payments/{payment_id}/review")
def review_payment(
    payment_id: int,
    review: PaymentReview,
    session: Session = Depends(get_session),
    admin: User = Depends(require_admin),
):
    decision = review.status.strip().lower()

    if decision not in ("approved", "rejected"):
        raise HTTPException(
            status_code=400,
            detail="Payment status must be approved or rejected.",
        )

    try:
        # Lock the payment row to prevent simultaneous reviews.
        payment = session.exec(
            select(PaymentTransaction)
            .where(PaymentTransaction.id == payment_id)
            .with_for_update()
        ).first()

        if not payment:
            raise HTTPException(
                status_code=404,
                detail="Payment transaction not found.",
            )

        if payment.status != "pending":
            raise HTTPException(
                status_code=409,
                detail=(
                    "This payment has already been reviewed. "
                    "It cannot be processed again."
                ),
            )

        user = session.exec(
            select(User)
            .where(User.id == payment.user_id)
            .with_for_update()
        ).first()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="The payment owner's account was not found.",
            )

        if decision == "approved":

            if payment.product_type == "lesson_plan":
                user.lesson_plan_credits += 1

            elif payment.product_type == "scheme_of_work":
                user.scheme_credits += 1

            elif payment.product_type == "unlimited_30_days":

                current_time = now_utc()

                existing_expiry = user.subscription_expires_at

                if existing_expiry and existing_expiry.tzinfo is None:
                    existing_expiry = existing_expiry.replace(
                        tzinfo=timezone.utc
                    )

                if (
                    existing_expiry
                    and existing_expiry > current_time
                ):
                    # Extend an existing active subscription.
                    subscription_start = existing_expiry
                else:
                    subscription_start = current_time

                subscription_expiry = (
                    subscription_start + timedelta(days=30)
                )

                subscription = Subscription(
                    user_id=user.id,
                    payment_id=payment.id,
                    plan_name="unlimited_30_days",
                    amount_tzs=10000,
                    starts_at=subscription_start,
                    expires_at=subscription_expiry,
                    status="active",
                )

                session.add(subscription)

                if (
                   not existing_expiry
                   or existing_expiry <= current_time
         ):
                  user.subscription_started_at = subscription_start

                user.subscription_expires_at = subscription_expiry
                user.plan_tier = "unlimited"

            else:
                raise HTTPException(
                    status_code=400,
                    detail="Unsupported payment product.",
                )

        payment.status = decision
        payment.reviewed_by = admin.email
        payment.reviewed_at = now_utc()
        payment.admin_note = review.admin_note

        session.add(user)
        session.add(payment)
        session.commit()

        session.refresh(payment)
        session.refresh(user)

        return {
            "success": True,
            "message": (
                "Payment approved and account benefits activated."
                if decision == "approved"
                else "Payment rejected. No credits or subscription were activated."
            ),
            "payment_id": payment.id,
            "status": payment.status,
            "user_email": user.email,
            "lesson_plan_credits": user.lesson_plan_credits,
            "scheme_credits": user.scheme_credits,
            "subscription_expires_at": user.subscription_expires_at,
        }

    except HTTPException:
        session.rollback()
        raise

    except Exception as exc:
        session.rollback()

        print(
            "PAYMENT REVIEW ERROR:",
            str(exc)
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to process payment review.",
        )


# ============================================================
# 34. ADMINISTRATOR - VIEW REGISTERED USERS
# ============================================================

@app.get("/admin/users")
def admin_get_users(
    session: Session = Depends(get_session),
    admin: User = Depends(require_admin),
):
    users = session.exec(
        select(User).order_by(User.created_at.desc())
    ).all()

    return [
        {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "school": user.school,
            "email_verified": user.email_verified,
            "role": user.role,
            "plan_tier": user.plan_tier,
            "lesson_plan_credits": user.lesson_plan_credits,
            "scheme_credits": user.scheme_credits,
            "subscription_started_at": user.subscription_started_at,
            "subscription_expires_at": user.subscription_expires_at,
            "created_at": user.created_at,
        }
        for user in users
    ]


# ============================================================
# 35. ADMINISTRATOR - MANUALLY GRANT CREDITS
# ============================================================

@app.post("/admin/users/credits")
def admin_grant_credits(
    adjustment: AdminCreditAdjustment,
    session: Session = Depends(get_session),
    admin: User = Depends(require_admin),
):
    if adjustment.product_type not in (
        "lesson_plan",
        "scheme_of_work",
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Credits can only be granted for "
                "lesson plans or schemes of work."
            ),
        )

    user = session.exec(
        select(User)
        .where(User.id == adjustment.user_id)
        .with_for_update()
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found.",
        )

    if adjustment.product_type == "lesson_plan":
        user.lesson_plan_credits += adjustment.credits
    else:
        user.scheme_credits += adjustment.credits

    session.add(user)
    session.commit()
    session.refresh(user)

    return {
        "success": True,
        "message": "Credits granted successfully.",
        "user_email": user.email,
        "lesson_plan_credits": user.lesson_plan_credits,
        "scheme_credits": user.scheme_credits,
        "admin_note": adjustment.admin_note,
        "granted_by": admin.email,
    }


# ============================================================
# END OF SMART LESSON PLANNER BACKEND
# ============================================================


@app.get("/health")
def health_check():
    return {"status": "ok"}
