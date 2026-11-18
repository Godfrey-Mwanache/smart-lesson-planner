import time
from typing import List
from dotenv import load_dotenv
from pydantic import BaseModel
from google import genai
from models import LessonRequest

load_dotenv()
client = genai.Client()


class LessonStage(BaseModel):
    time: str
    stage: str
    teaching_activities: str
    learning_activities: str
    assessment: str


class TpackIctActivities(BaseModel):
    technological_knowledge: str
    pedagogical_knowledge: str
    content_knowledge: str


class GeneratedLessonContent(BaseModel):
    t_learning_materials: str
    references: str
    lesson_stages: List[LessonStage]
    tpack_ict_activities: TpackIctActivities


def generate_cbc_lesson(request: LessonRequest) -> GeneratedLessonContent:
    prompt = f"""
    You are an expert Tanzania Institute of Education (TIE) curriculum designer specializing in competence-based education and TPACK ICT integration.
    Create a practical, concise, classroom-ready TIE lesson plan for the following details:
    - Teacher: {request.teacher_name}
    - School: {request.school}
    - Date: {request.date}
    - Subject: {request.subject}
    - Level: {request.level}
    - Lesson Duration: {request.duration}
    - Main Competence: {request.main_competence}
    - Specific Competence: {request.specific_competence}
    - Main Activity: {request.main_activity}
    - Specific Activity: {request.specific_activity}
    - Teacher's Initial Notes / Preferred ICT: {request.teaching_activities}

    Provide:
    1. t_learning_materials: Specific teaching and learning materials/aids needed.
    2. references: Relevant TIE syllabus, textbooks, and digital references.
    3. lesson_stages: A list of the 4 standard TIE CBC lesson stages in exact order:
       - Introduction (e.g., 05 min)
       - Competence development (e.g., 15 min)
       - Design (e.g., 15 min)
       - Realisation (e.g., 05 min)
       Make sure the time allocations sum up to {request.duration}, and include clear, concise teaching_activities, learning_activities, and assessment for each stage.
    4. tpack_ict_activities: Concise breakdown for technological_knowledge, pedagogical_knowledge, and content_knowledge.
    """

    models_to_try = ["gemini-3.5-flash-lite", "gemini-3.5-flash","gemini-3.8-flash","gemini-3.8-pro","gemini-3.6-flash"]
    last_error = None

    for model_name in models_to_try:
        for attempt in range(3):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config={
                        "response_mime_type": "application/json",
                        "response_schema": GeneratedLessonContent,
                    },
                )
                return response.parsed
            except Exception as e:
                last_error = e
                if "503" in str(e) or "UNAVAILABLE" in str(e):
                    time.sleep(1.5)
                    continue
                raise e

    raise last_error
