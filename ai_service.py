
import os
import re
import time

from datetime import datetime, timedelta
from typing import List, Optional

from dotenv import load_dotenv
from pydantic import BaseModel, Field
from google import genai

from models import LessonRequest, SchemeOfWorkRequest

from tie_curriculum import (
    get_tie_curriculum_context,
    append_tie_reference,
)
# ============================================================
# 1. INITIAL CONFIGURATION
# ============================================================

load_dotenv()

client = genai.Client()


# ============================================================
# 2. LESSON STAGE STRUCTURE
# ============================================================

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


# ============================================================
# 3. DURATION UTILITIES
# ============================================================

def duration_to_minutes(duration: str) -> int:
    """
    Convert common duration formats into minutes.

    Supported examples:
    40 minutes
    40 min
    1 hour
    1 hour 30 minutes
    1h 30m
    """

    if not duration:
        raise ValueError("Lesson duration is required.")

    value = duration.strip().lower()

    hours = re.search(
        r"(\d+)\s*(?:hours?|hrs?|h)\b",
        value
    )

    minutes = re.search(
        r"(\d+)\s*(?:minutes?|mins?|m)\b",
        value
    )

    # Handle formats such as 1h30m.
    total = 0

    if hours:
        total += int(hours.group(1)) * 60

    if minutes:
        total += int(minutes.group(1))

    # Handle a plain number, e.g. "40".
    if not hours and not minutes:
        if value.isdigit():
            total = int(value)
        else:
            raise ValueError(
                f"Unsupported lesson duration: {duration}"
            )

    if total <= 0:
        raise ValueError("Lesson duration must be greater than zero.")

    return total


# ============================================================
# 4. AUTOMATIC ENDING TIME
# ============================================================

def calculate_end_time(
    start_time: Optional[str],
    duration: str
) -> Optional[str]:

    if not start_time:
        return None

    try:
        start = datetime.strptime(
            start_time.strip(),
            "%H:%M"
        )

        minutes = duration_to_minutes(duration)

        end = start + timedelta(minutes=minutes)

        return end.strftime("%H:%M")

    except ValueError as error:
        raise ValueError(
            f"Unable to calculate lesson ending time: {error}"
        )


# ============================================================
# 5. VALIDATE LESSON STAGE ALLOCATIONS
# ============================================================

EXPECTED_STAGES = [
    "Introduction",
    "Competence development",
    "Design",
    "Realisation"
]


def stage_time_to_minutes(stage_time: str) -> int:
    """
    Extract the number of minutes from a stage time.

    Examples:
    05 min
    10 minutes
    15 mins
    """

    match = re.search(
        r"(\d+)\s*(?:minutes?|mins?|min)\b",
        stage_time.strip().lower()
    )

    if not match:
        # Allow a plain numerical value.
        if stage_time.strip().isdigit():
            return int(stage_time.strip())

        raise ValueError(
            f"Invalid lesson stage time: {stage_time}"
        )

    return int(match.group(1))


def validate_lesson_stages(
    stages: List[LessonStage],
    expected_duration: int
):
    """
    Ensure that exactly four standard stages are returned
    and that their total time equals the lesson duration.
    """

    if len(stages) != 4:
        raise ValueError(
            "The generated lesson must contain exactly four stages."
        )

    for index, expected_name in enumerate(EXPECTED_STAGES):

        actual_name = stages[index].stage.strip().lower()

        if actual_name != expected_name.lower():
            raise ValueError(
                f"Stage {index + 1} must be {expected_name}."
            )

    total_minutes = sum(
        stage_time_to_minutes(stage.time)
        for stage in stages
    )

    if total_minutes != expected_duration:
        raise ValueError(
            f"Lesson stage allocations total {total_minutes} minutes, "
            f"but the selected duration is {expected_duration} minutes."
        )


# ============================================================
# 6. BUILD LESSON GENERATION PROMPT
# ============================================================

def build_lesson_prompt(
    request: LessonRequest,
    calculated_end_time: Optional[str]
) -> str:

    total_minutes = duration_to_minutes(request.duration)

    class_name = getattr(request, "class_name", None) or "Not specified"

    start_time = getattr(request, "start_time", None) or "Not specified"

    end_time = calculated_end_time or "Not specified"

    curriculum_context = get_tie_curriculum_context(
        request.level,
        class_name,
        request.subject
    )
    registered_boys = getattr(request, "registered_boys", 0)
    registered_girls = getattr(request, "registered_girls", 0)

    present_boys = getattr(request, "present_boys", 0)
    present_girls = getattr(request, "present_girls", 0)

    return f"""
You are an experienced Tanzanian
curriculum designer and competence-based education specialist.

Your task is to prepare a professional, practical and classroom-ready
Tanzanian CBC lesson plan.

Use the information supplied by the teacher.

============================================================
LESSON INFORMATION
============================================================

Teacher: {request.teacher_name}

School: {request.school}

Date: {request.date}

Education Level: {request.level}

Class: {class_name}

Subject: {request.subject}

Registered Curriculum Context for Selected Class:

{curriculum_context or "No registered official curriculum dataset is available for this selection. Follow the teacher's supplied curriculum information."}
Lesson Duration: {request.duration}

Total Duration in Minutes: {total_minutes}

Starting Time: {start_time}

Calculated Ending Time: {end_time}

Main Competence: {request.main_competence}

Specific Competence: {request.specific_competence}

Main Activity: {request.main_activity}

Specific Activity: {request.specific_activity}

Teacher's Initial Notes / Preferred ICT:
{request.teaching_activities}

============================================================
LEARNER ATTENDANCE INFORMATION
============================================================

Registered Boys: {registered_boys}

Registered Girls: {registered_girls}

Present Boys: {present_boys}

Present Girls: {present_girls}

============================================================
CURRICULUM AND CONTENT REQUIREMENTS
============================================================

1. Follow Tanzanian competence-based education principles.

2. Respect the selected education level, class and subject.

3. Develop activities that are appropriate for the learners'
   age, level and available classroom resources.

4. Use the teacher's supplied competencies and activities as
   the primary instructions.

5. Do not invent official curriculum or syllabus titles, textbook authors,
   publication years, publishers or page numbers.

6. If an exact reference cannot be verified from available
   information, clearly identify it as requiring verification.

7. Avoid presenting unsupported information as an official
   curriculum requirement.

8. Teaching activities must describe what the teacher does.

9. Learning activities must describe what learners do.

10. Assessment must show how the teacher checks achievement
    of the specific competence.

============================================================
REQUIRED LESSON STAGES
============================================================

Return exactly FOUR lesson stages in this exact order:

1. Introduction
2. Competence development
3. Design
4. Realisation

The sum of all four stage allocations MUST equal
{total_minutes} minutes.

Do not add an extra stage.

Do not omit any stage.

Use clear time allocations such as:

05 min
10 min
15 min

For every stage provide:

- time
- stage
- teaching_activities
- learning_activities
- assessment

Ensure the activities are realistic and achievable within
the allocated time.

============================================================
TEACHING AND LEARNING MATERIALS
============================================================

Provide specific materials and resources needed for the lesson.

Consider:

- Available classroom materials.
- Locally available teaching aids.
- Subject-specific resources.
- ICT resources where appropriate.

Do not assume that a school has expensive equipment.

============================================================
TPACK ICT INTEGRATION
============================================================

Provide a concise but meaningful explanation of:

1. technological_knowledge
2. pedagogical_knowledge
3. content_knowledge

Show how technology supports teaching and learning.

Where ICT equipment is unavailable, suggest a practical
alternative.

============================================================
REFERENCES
============================================================

Provide relevant references where known.

Separate the following:

- Relevant official curriculum or syllabus from the applicable education authority, where known.
- Applicable subject and class textbook.
- Additional digital learning resources, where appropriate.

Never invent authors, years, titles or publishers.

============================================================
OUTPUT FORMAT
============================================================

Return valid structured JSON matching the supplied schema.

The output must contain:

- t_learning_materials
- references
- lesson_stages
- tpack_ict_activities

Do not include markdown fences or explanations outside the JSON.
"""


# ============================================================
# 7. GENERATE CBC LESSON
# ============================================================

def generate_cbc_lesson(
    request: LessonRequest
) -> GeneratedLessonContent:

    total_minutes = duration_to_minutes(request.duration)

    # Validate attendance before generating.
    if request.present_boys > request.registered_boys:
        raise ValueError(
            "Present boys cannot exceed registered boys."
        )

    if request.present_girls > request.registered_girls:
        raise ValueError(
            "Present girls cannot exceed registered girls."
        )

    # Calculate the ending time automatically.
    calculated_end_time = calculate_end_time(
        request.start_time,
        request.duration
    )

    prompt = build_lesson_prompt(
        request,
        calculated_end_time
    )

    # Retain the existing model fallback configuration.
    models_to_try = [
        "gemini-3.5-flash-lite",
        "gemini-3.5-flash",
        "gemini-3.8-flash",
        "gemini-3.8-pro",
        "gemini-3.6-flash"
    ]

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

                generated_content = response.parsed

                if generated_content is None:
                    raise ValueError(
                        "Gemini returned an empty lesson response."
                    )

                # Confirm that all four stages are correct.
                validate_lesson_stages(
                    generated_content.lesson_stages,
                    total_minutes
                )

                generated_content.references = append_tie_reference(
                    generated_content.references,
                    request.level,
                    request.subject,
                    request.class_name
)

                return generated_content

            except Exception as error:

                last_error = error

                error_message = str(error).upper()

                temporary_error = any(
                    code in error_message
                    for code in [
                        "503",
                        "UNAVAILABLE",
                        "429",
                        "RESOURCE_EXHAUSTED",
                        "500",
                        "INTERNAL"
                    ]
                )

                if temporary_error:
                    time.sleep(1.5 * (attempt + 1))
                    continue

                # Try another model if the generated response
                # does not meet the required lesson structure.
                if isinstance(error, ValueError):
                    break

                raise

    raise RuntimeError(
        "Lesson generation failed. Please try again later. "
        f"Last error: {last_error}"
    )

# ============================================================
# 8. SCHEME OF WORK STRUCTURE
# ============================================================

class SchemeWeek(BaseModel):
    week_number: int
    week_title: str
    topic: str
    subtopic: str
    main_competence: str = ""
    specific_competence: str
    main_learning_activities: List[str] = Field(default_factory=list)
    specific_learning_activities: List[str] = Field(default_factory=list)
    month: str = ""
    learning_objectives: List[str]
    teaching_activities: List[str]
    learning_activities: List[str]
    teaching_learning_materials: List[str]
    assessment_activities: List[str]
    references: List[str] = Field(default_factory=list)
    remarks: str = ""
    periods: int


class GeneratedSchemeContent(BaseModel):
    weekly_plan: List[SchemeWeek]
    references: str


# ============================================================
# 9. VALIDATE GENERATED SCHEME
# ============================================================

def validate_scheme_weeks(
    weeks: List[SchemeWeek],
    expected_weeks: int
):
    """
    Ensure that Gemini returns exactly the requested number
    of weeks, in the correct sequential order.
    """

    if len(weeks) != expected_weeks:
        raise ValueError(
            f"The scheme must contain exactly {expected_weeks} weeks. "
            f"Gemini returned {len(weeks)} weeks."
        )

    for index, week in enumerate(weeks, start=1):

        if week.week_number != index:
            raise ValueError(
                f"Week numbering must be sequential. "
                f"Expected week {index}."
            )

        if week.periods <= 0:
            raise ValueError(
                f"Week {index} must have at least one teaching period."
            )

        if not week.topic.strip():
            raise ValueError(
                f"Week {index} must have a topic."
            )

        if not week.subtopic.strip():
            raise ValueError(
                f"Week {index} must have a subtopic."
            )


# ============================================================
# 10. BUILD SCHEME OF WORK PROMPT
# ============================================================

def build_scheme_prompt(
    request: SchemeOfWorkRequest
) -> str:

    term = request.term or "Not specified"
    start_date = request.start_date or "Not specified"
    end_date = request.end_date or "Not specified"

    additional_instructions = (
        request.additional_instructions or "None"
    )
    curriculum_context = get_tie_curriculum_context(
        request.level,
        request.class_name,
        request.subject
    )
    return f"""
You are an experienced Tanzanian
curriculum specialist and competence-based education expert.

Prepare a professional Tanzanian competence-based Scheme of Work
for the teacher using the information provided below.

============================================================
SCHEME OF WORK INFORMATION
============================================================

Teacher: {request.teacher_name}

School: {request.school}

Education Level: {request.level}

Class: {request.class_name}

Subject: {request.subject}
Registered Curriculum Context for Selected Class:

{curriculum_context or "No registered official curriculum dataset is available for this selection. Follow the existing curriculum requirements and teacher instructions."}
Academic Year: {request.academic_year}

Term: {term}

Starting Date: {start_date}

Ending Date: {end_date}

Number of Teaching Weeks: {request.number_of_weeks}

Additional Instructions:
{additional_instructions}

============================================================
CURRICULUM REQUIREMENTS
============================================================

1. Follow Tanzanian competence-based education principles.

2. Ensure that topics and subtopics are appropriate for the
   selected education level, class and subject.

3. Arrange topics in a logical teaching and learning sequence.

4. Develop realistic learning objectives that can be assessed.

5. Make teaching activities describe what the teacher does.

6. Make learning activities describe what learners do.

7. Include appropriate teaching and learning materials.

8. Include meaningful assessment activities for every week.

9. Suggest locally available teaching and learning resources.

10. Integrate ICT where appropriate, considering the resources
    that may realistically be available in Tanzanian schools.

11. Do not invent official curriculum or syllabus titles, textbook authors,
    publication years, publishers or page numbers.

12. Do not claim that a topic or competence is officially prescribed
    unless it can be verified from available information.

13. Where an exact curriculum reference cannot be verified,
    clearly indicate that it requires verification.

============================================================
WEEKLY DISTRIBUTION
============================================================

Generate exactly {request.number_of_weeks} weeks.

Number the weeks consecutively from 1 to
{request.number_of_weeks}.

For EVERY week, provide:

- week_number
- week_title
- topic
- subtopic
- main_competence
- specific_competence
- main_learning_activities
- specific_learning_activities
- month
- learning_objectives
- teaching_activities
- learning_activities
- teaching_learning_materials
- assessment_activities
- references
- remarks
- periods

For the new syllabus Scheme of Work layout:

- main_competence must identify the broad competence addressed.
- specific_competence must identify the specific competence addressed.
- main_learning_activities must summarise the broad learning activities.
- specific_learning_activities must describe the detailed activities learners perform.
- Keep learning_activities populated as well for compatibility with existing records.
- month must be based on the supplied starting date and weekly sequence.
- If dates are not supplied or the month cannot be determined, use "—".
- references must contain only relevant references for that week.
- remarks should be left as an empty string unless a meaningful remark is appropriate.

IMPORTANT:

- Do not omit any week.
- Do not repeat week numbers.
- Do not leave required fields empty.
- Each week must contain meaningful learning activities.
- Learning objectives must be measurable.
- Activities must be appropriate for the selected class.
- Do not add weeks beyond the requested number.
- Do not invent dates where dates have not been provided.

============================================================
REFERENCES
============================================================

Provide relevant references where known.

Consider:

1. Relevant official curriculum or syllabus from the applicable education authority, where known.
2. Appropriate subject and class textbook.
3. Additional educational resources where appropriate.

Never fabricate bibliographic details.

Clearly identify references that require teacher verification.

============================================================
OUTPUT FORMAT
============================================================

Return valid structured JSON matching the supplied schema.

The output must contain:

- weekly_plan
- references

Do not include Markdown fences or explanations outside JSON.
"""


# ============================================================
# 11. GENERATE TANZANIAN SCHEME OF WORK
# ============================================================

def generate_scheme_of_work(
    request: SchemeOfWorkRequest
) -> GeneratedSchemeContent:

    if request.number_of_weeks < 1 or request.number_of_weeks > 52:
        raise ValueError(
            "The number of weeks must be between 1 and 52."
        )

    if request.start_date and request.end_date:
        try:
            start = datetime.strptime(
                request.start_date.strip(),
                "%Y-%m-%d"
            )

            end = datetime.strptime(
                request.end_date.strip(),
                "%Y-%m-%d"
            )

            if end < start:
                raise ValueError(
                    "The ending date cannot be earlier than the starting date."
                )

        except ValueError as error:
            raise ValueError(
                f"Invalid scheme date: {error}"
            )

    prompt = build_scheme_prompt(request)

    # Retain the existing Gemini model fallback configuration.
    models_to_try = [
        "gemini-3.5-flash-lite",
        "gemini-3.5-flash",
        "gemini-3.8-flash",
        "gemini-3.8-pro",
        "gemini-3.6-flash"
    ]

    last_error = None

    for model_name in models_to_try:

        for attempt in range(3):

            try:

                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config={
                        "response_mime_type": "application/json",
                        "response_schema": GeneratedSchemeContent,
                    },
                )

                generated_content = response.parsed

                if generated_content is None:
                    raise ValueError(
                        "Gemini returned an empty Scheme of Work."
                    )

                validate_scheme_weeks(
                    generated_content.weekly_plan,
                    request.number_of_weeks
                )

                generated_content.references = append_tie_reference(
                    generated_content.references,
                    request.level,
                    request.subject,
                    request.class_name
)

                return generated_content

            except Exception as error:

                last_error = error

                error_message = str(error).upper()

                temporary_error = any(
                    code in error_message
                    for code in [
                        "503",
                        "UNAVAILABLE",
                        "429",
                        "RESOURCE_EXHAUSTED",
                        "500",
                        "INTERNAL"
                    ]
                )

                if temporary_error:
                    time.sleep(1.5 * (attempt + 1))
                    continue

                if isinstance(error, ValueError):
                    break

                raise

    raise RuntimeError(
        "Scheme of Work generation failed. Please try again later. "
        f"Last error: {last_error}"
    )


# ============================================================
# DYNAMIC CURRICULUM OPTIONS
# ============================================================

class MainCompetenceOption(BaseModel):
    code: str
    description: str


class CurriculumEntry(BaseModel):
    main_competence: str
    specific_competence: str
    activities: List[str]


class GeneratedCurriculumOptions(BaseModel):
    main_competences: List[MainCompetenceOption]
    entries: List[CurriculumEntry]


def generate_curriculum_options(level: str, class_name: str, subject: str):
    """
    Generate selectable curriculum suggestions for a level,
    class and subject when no verified curriculum is registered.

    These suggestions are not represented as official syllabus data.
    """

    prompt = f"""
You are an experienced Tanzanian competence-based education
curriculum specialist.

Prepare useful curriculum selection options for a teacher.

SELECTED EDUCATION DETAILS
Education level: {level}
Class: {class_name}
Subject: {subject}

Generate:
1. Relevant main competences, each with a short unique code
   such as 1.0, 2.0, 3.0.
2. Specific competences belonging to those main competences.
3. Three to six practical learning activities for each
   specific competence.

Requirements:
- Make the content appropriate for the selected level and class.
- Align with Tanzanian competence-based education principles.
- Use clear, professional curriculum language.
- Keep activities practical and suitable for classroom teaching.
- Do not invent official syllabus titles, publication years,
  page numbers, or claim that the output is verified.
- Return structured JSON matching the supplied response schema.
"""

    # Use one model attempt to avoid unnecessary API quota usage.
    models_to_try = ["gemini-3.5-flash-lite"]

    last_error = None

    for model_name in models_to_try:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config={
                    "response_mime_type": "application/json",
                    "response_schema": GeneratedCurriculumOptions,
                },
            )

            result = response.parsed

            if result is None:
                raise ValueError(
                    "Gemini returned empty curriculum options."
                )

            if not result.main_competences or not result.entries:
                raise ValueError(
                    "Gemini returned incomplete curriculum options."
                )

            main_competences = {
                item.code.strip(): item.description.strip()
                for item in result.main_competences
                if item.code.strip() and item.description.strip()
            }

            if not main_competences:
                raise ValueError(
                    "Gemini returned no usable main competences."
                )

            cleaned_entries = []

            for entry in result.entries:
                activities = [
                    str(activity).strip()
                    for activity in entry.activities
                    if str(activity).strip()
                ]

                if (
                    entry.main_competence in main_competences
                    and entry.specific_competence.strip()
                    and activities
                ):
                    cleaned_entries.append({
                        "main_competence": entry.main_competence,
                        "specific_competence": entry.specific_competence.strip(),
                        "activities": activities,
                    })

            if not cleaned_entries:
                raise ValueError(
                    "No usable specific competences were generated."
                )

            return {
                "main_competences": main_competences,
                "entries": cleaned_entries,
            }

        except Exception as error:
            last_error = error
            message = str(error).upper()

            # Do not repeatedly retry a model after quota exhaustion.
            if any(code in message for code in [
                "429", "RESOURCE_EXHAUSTED", "QUOTA"
            ]):
                break

    raise RuntimeError(
        "Unable to prepare curriculum options at this time. "
        f"Last error: {last_error}"
    )
