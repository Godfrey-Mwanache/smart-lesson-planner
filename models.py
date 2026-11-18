from sqlmodel import SQLModel, Field
from sqlalchemy import Column, JSON
from typing import Optional, List, Dict, Any

# 1. USER / LOGIN TABLE IN POSTGRESQL
class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    full_name: str
    email: str = Field(index=True, unique=True)
    school: Optional[str] = None
    hashed_password: str
    plan_tier: str = Field(default="free")

# 2. AUTH REQUEST & RESPONSE SCHEMAS
class UserCreate(SQLModel):
    full_name: str
    email: str
    school: Optional[str] = None
    password: str

class UserLogin(SQLModel):
    email: str
    password: str

class UserResponse(SQLModel):
    id: int
    full_name: str
    email: str
    school: Optional[str] = None
    plan_tier: str

# 3. LESSON REQUEST SCHEMA
class LessonRequest(SQLModel):
    user_id: Optional[int] = None
    teacher_name: str
    school: str
    date: str
    subject: str
    main_competence: str
    specific_competence: str
    main_activity: str
    specific_activity: str
    level: str
    duration: str
    teaching_activities: str

# 4. LESSON PLAN TABLE IN POSTGRESQL
class LessonPlan(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: Optional[int] = Field(default=None, foreign_key="user.id", index=True)
    teacher_name: str
    school: str
    date: str
    subject: str
    main_competence: str
    specific_competence: str
    main_activity: str
    specific_activity: str
    level: str
    duration: str
    teaching_activities: str
    t_learning_materials: str
    references: str
    tpack_ict_activities: Dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    lesson_stages: List[Dict[str, Any]] = Field(default_factory=list, sa_column=Column(JSON))
