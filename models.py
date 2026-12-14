
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any

from sqlmodel import SQLModel, Field
from sqlalchemy import Column, JSON, DateTime


# ============================================================
# COMMON UTILITIES
# ============================================================

def utc_now():
    """Return the current timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)


# ============================================================
# 1. USER ACCOUNT MODEL
# ============================================================

class User(SQLModel, table=True):

    __tablename__ = "user"

    id: Optional[int] = Field(default=None, primary_key=True)

    full_name: str
    email: str = Field(index=True, unique=True)

    school: Optional[str] = None
    hashed_password: str

    # Account verification
    email_verified: bool = Field(default=False)

    # Account permissions
    role: str = Field(default="teacher", index=True)

    # Account plan
    plan_tier: str = Field(default="free")

    # Pay-per-document credits
    lesson_plan_credits: int = Field(default=0)
    scheme_credits: int = Field(default=0)

    # Unlimited subscription
    subscription_started_at: Optional[datetime] = Field(
        default=None,
        sa_column=Column(DateTime(timezone=True), nullable=True)
    )

    subscription_expires_at: Optional[datetime] = Field(
        default=None,
        sa_column=Column(DateTime(timezone=True), nullable=True)
    )

    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(
            DateTime(timezone=True),
            nullable=False
        )
    )


# ============================================================
# 2. REGISTRATION SCHEMAS
# ============================================================

class UserCreate(SQLModel):

    full_name: str
    email: str
    school: Optional[str] = None

    password: str


class UserLogin(SQLModel):

    email: str
    password: str
    remember_me: bool = False


class UserResponse(SQLModel):
    id: int
    full_name: str
    email: str
    school: Optional[str] = None
    plan_tier: str
    email_verified: bool = False
    role: str = "teacher"
    lesson_plan_credits: int = 0
    scheme_credits: int = 0
    subscription_started_at: Optional[datetime] = None
    subscription_expires_at: Optional[datetime] = None


# ============================================================
# 3. EMAIL ACTIVATION TOKEN
# ============================================================

class EmailVerificationToken(SQLModel, table=True):

    __tablename__ = "emailverificationtoken"

    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )

    user_id: int = Field(
        foreign_key="user.id",
        index=True
    )

    # Store a HASH of the activation token, never the raw token.
    token_hash: str = Field(index=True, unique=True)

    expires_at: datetime = Field(
        sa_type=DateTime(timezone=True)
    )

    used_at: Optional[datetime] = Field(
        default=None,
        sa_type=DateTime(timezone=True)
    )

    created_at: datetime = Field(
        default_factory=utc_now,
        sa_type=DateTime(timezone=True)
    )


# ============================================================
# 4. EMAIL OTP CHALLENGES
# ============================================================

class EmailOTPChallenge(SQLModel, table=True):

    __tablename__ = "emailotpchallenge"

    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )

    user_id: int = Field(
        foreign_key="user.id",
        index=True
    )

    email: str = Field(index=True)

    # Allowed purposes:
    # signin
    # password_reset
    purpose: str = Field(index=True)

    # Store a HASH of the OTP, never the actual OTP.
    code_hash: str

    expires_at: datetime = Field(
        sa_type=DateTime(timezone=True)
    )

    attempts: int = Field(default=0)

    max_attempts: int = Field(default=5)

    used_at: Optional[datetime] = Field(
        default=None,
        sa_type=DateTime(timezone=True)
    )

    created_at: datetime = Field(
        default_factory=utc_now,
        sa_type=DateTime(timezone=True)
    )


# ============================================================
# 5. LESSON PLAN REQUEST
# ============================================================

class LessonRequest(SQLModel):

    user_id: Optional[int] = None

    teacher_name: str
    school: str

    date: str
    subject: str

    # Education level and class
    level: str
    class_name: Optional[str] = None

    # Lesson timing
    duration: str
    start_time: Optional[str] = None
    end_time: Optional[str] = None

    # Attendance information
    registered_boys: int = Field(default=0, ge=0)
    registered_girls: int = Field(default=0, ge=0)

    present_boys: int = Field(default=0, ge=0)
    present_girls: int = Field(default=0, ge=0)

    # Competencies
    main_competence: str
    specific_competence: str

    # Learning activities
    main_activity: str
    specific_activity: str

    teaching_activities: str


# ============================================================
# 6. SAVED LESSON PLAN
# ============================================================

class LessonPlan(SQLModel, table=True):

    __tablename__ = "lessonplan"

    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )

    user_id: Optional[int] = Field(
        default=None,
        foreign_key="user.id",
        index=True
    )

    teacher_name: str
    school: str

    date: str
    subject: str

    level: str
    class_name: Optional[str] = None

    duration: str

    start_time: Optional[str] = None
    end_time: Optional[str] = None

    # Attendance
    registered_boys: int = Field(default=0)
    registered_girls: int = Field(default=0)

    present_boys: int = Field(default=0)
    present_girls: int = Field(default=0)

    # Competencies
    main_competence: str
    specific_competence: str

    # Learning activities
    main_activity: str
    specific_activity: str

    teaching_activities: str

    # Generated content
    t_learning_materials: str
    references: str

    tpack_ict_activities: Dict[str, Any] = Field(
        default_factory=dict,
        sa_column=Column(JSON, nullable=False)
    )

    lesson_stages: List[Dict[str, Any]] = Field(
        default_factory=list,
        sa_column=Column(JSON, nullable=False)
    )

    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(
            DateTime(timezone=True),
            nullable=False
        )
    )


# ============================================================
# 7. SCHEME OF WORK REQUEST
# ============================================================

class SchemeOfWorkRequest(SQLModel):

    user_id: Optional[int] = None

    teacher_name: str
    school: str

    level: str
    class_name: str
    subject: str

    academic_year: int = Field(
        ge=2000,
        le=2100
    )

    term: Optional[str] = None

    start_date: Optional[str] = None
    end_date: Optional[str] = None

    number_of_weeks: int = Field(
        default=12,
        ge=1,
        le=52
    )

    additional_instructions: Optional[str] = None


# ============================================================
# 8. SAVED SCHEME OF WORK
# ============================================================

class SchemeOfWork(SQLModel, table=True):

    __tablename__ = "schemeofwork"

    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )

    user_id: Optional[int] = Field(
        default=None,
        foreign_key="user.id",
        index=True
    )

    teacher_name: str
    school: str

    level: str
    class_name: str
    subject: str

    academic_year: int
    term: Optional[str] = None

    start_date: Optional[str] = None
    end_date: Optional[str] = None

    # Weekly scheme content
    weekly_plan: List[Dict[str, Any]] = Field(
        default_factory=list,
        sa_column=Column(JSON, nullable=False)
    )

    references: str = ""

    status: str = Field(default="completed")

    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(
            DateTime(timezone=True),
            nullable=False
        )
    )


# ============================================================
# 9. PAYMENT TRANSACTION
# ============================================================

class PaymentTransaction(SQLModel, table=True):

    __tablename__ = "paymenttransaction"

    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )

    user_id: int = Field(
        foreign_key="user.id",
        index=True
    )

    # Allowed products:
    # lesson_plan
    # scheme_of_work
    # unlimited_30_days
    product_type: str = Field(index=True)

    # Amount in Tanzanian Shillings
    amount_tzs: int = Field(gt=0)

    # Teacher's Selcom payment reference
    transaction_reference: str = Field(index=True)

    # pending, approved, rejected, used, refunded
    status: str = Field(
        default="pending",
        index=True
    )

    # Administrator who reviewed the payment
    reviewed_by: Optional[str] = None

    reviewed_at: Optional[datetime] = Field(
        default=None,
        sa_type=DateTime(timezone=True)
    )

    admin_note: Optional[str] = None

    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(
            DateTime(timezone=True),
            nullable=False
        )
    )


# ============================================================
# 10. PAYMENT SUBMISSION SCHEMA
# ============================================================

class PaymentCreate(SQLModel):
    product_type: str
    transaction_reference: str = Field(min_length=3, max_length=100)


class PaymentReview(SQLModel):

    status: str

    admin_note: Optional[str] = None


# ============================================================
# 11. SUBSCRIPTION HISTORY
# ============================================================

class Subscription(SQLModel, table=True):

    __tablename__ = "subscription"

    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )

    user_id: int = Field(
        foreign_key="user.id",
        index=True
    )

    payment_id: int = Field(
        foreign_key="paymenttransaction.id",
        index=True
    )

    plan_name: str = Field(
        default="unlimited_30_days"
    )

    amount_tzs: int = Field(default=10000)

    starts_at: datetime = Field(
        sa_type=DateTime(timezone=True)
    )

    expires_at: datetime = Field(
        sa_type=DateTime(timezone=True),
        index=True
    )

    status: str = Field(default="active")

    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(
            DateTime(timezone=True),
            nullable=False
        )
    )


# ============================================================
# GMAIL API OAUTH CREDENTIALS
# ============================================================

class GmailOAuthCredential(SQLModel, table=True):
    __tablename__ = "gmailoauthcredential"

    id: Optional[int] = Field(default=1, primary_key=True)

    sender_email: str = Field(index=True)

    encrypted_refresh_token: str

    created_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(
            DateTime(timezone=True),
            nullable=False
        )
    )

    updated_at: datetime = Field(
        default_factory=utc_now,
        sa_column=Column(
            DateTime(timezone=True),
            nullable=False
        )
    )
