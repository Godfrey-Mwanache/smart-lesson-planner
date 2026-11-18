import hashlib
import secrets
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from contextlib import asynccontextmanager

from database import create_db_and_tables, get_session
from models import (
    LessonPlan,
    LessonRequest,
    User,
    UserCreate,
    UserLogin,
    UserResponse,
)
from ai_service import generate_cbc_lesson


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    pwd_hash = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000).hex()
    return f"{salt}${pwd_hash}"


def verify_password(plain_password: str, stored_password: str) -> bool:
    try:
        salt, pwd_hash = stored_password.split("$")
        check_hash = hashlib.pbkdf2_hmac("sha256", plain_password.encode("utf-8"), salt.encode("utf-8"), 100000).hex()
        return secrets.compare_digest(check_hash, pwd_hash)
    except ValueError:
        return False


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    title="Smart Lesson Planner",
    description="ICT-Integrated Tanzanian CBC lesson plan generator backed by PostgreSQL.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"status": "Online", "database": "PostgreSQL", "ai_engine": "Gemini"}


@app.post("/register/", response_model=UserResponse)
def register_user(user_data: UserCreate, session: Session = Depends(get_session)):
    existing_user = session.exec(select(User).where(User.email == user_data.email.lower().strip())).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=user_data.email.lower().strip(),
        school=user_data.school.strip() if user_data.school else None,
        hashed_password=hash_password(user_data.password),
    )
    session.add(new_user)
    session.commit()
    session.refresh(new_user)
    return new_user


@app.post("/login/", response_model=UserResponse)
def login_user(credentials: UserLogin, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == credentials.email.lower().strip())).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    return user


@app.post("/generate-lesson/", response_model=LessonPlan)
def create_ai_lesson(request: LessonRequest, session: Session = Depends(get_session)):
    try:
        ai_content = generate_cbc_lesson(request)

        new_lesson = LessonPlan(
            user_id=request.user_id,
            teacher_name=request.teacher_name,
            school=request.school,
            date=request.date,
            subject=request.subject,
            main_competence=request.main_competence,
            specific_competence=request.specific_competence,
            main_activity=request.main_activity,
            specific_activity=request.specific_activity,
            level=request.level,
            duration=request.duration,
            teaching_activities=request.teaching_activities,
            t_learning_materials=ai_content.t_learning_materials,
            references=ai_content.references,
            tpack_ict_activities=ai_content.tpack_ict_activities.model_dump(),
            lesson_stages=[stage.model_dump() for stage in ai_content.lesson_stages],
        )

        session.add(new_lesson)
        session.commit()
        session.refresh(new_lesson)
        return new_lesson

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")


@app.get("/lessons/", response_model=list[LessonPlan])
def get_all_lessons(user_id: Optional[int] = None, session: Session = Depends(get_session)):
    if user_id is not None:
        lessons = session.exec(select(LessonPlan).where(LessonPlan.user_id == user_id)).all()
    else:
        lessons = session.exec(select(LessonPlan)).all()
    return lessons


@app.delete("/lessons/{lesson_id}")
def delete_lesson(lesson_id: int, session: Session = Depends(get_session)):
    lesson = session.get(LessonPlan, lesson_id)
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson plan not found")

    session.delete(lesson)
    session.commit()
    return {"message": "Lesson plan deleted successfully"}
