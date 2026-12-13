"""
Verified TIE Computer Science curriculum data.
Source: TIE Computer Science Syllabus for Ordinary Secondary
Education Form I-IV (2023).

Only verified Form I-IV allocations are included.
"""

TIE_SYLLABUS_REFERENCE = (
    "Tanzania Institute of Education (TIE). (2023). "
    "Computer Science Syllabus for Ordinary Secondary Education "
    "Form I-IV. Dar es Salaam, Tanzania."
)

MAIN_COMPETENCES = {
    "1.0": "Demonstrate mastery of the basic Concepts of Computer Science",
    "2.0": "Demonstrate mastery of the basic principles of Computer Science",
    "3.0": "Demonstrate mastery of the basic principles of data management",
}

CURRICULUM = {
    "Form I": [
        {
            "main_competence": "1.0",
            "specific_competence": "1.1 Demonstrate an understanding the field of Computer Science and its related fields",
            "activities": [
                "Describe the concept of Computer Science, including its meaning, importance and applications.",
                "Describe related fields including Information Technology, ICT, Information Systems and Computer Engineering."
            ]
        },
        {
            "main_competence": "1.0",
            "specific_competence": "1.2 Demonstrate an understanding of computer systems",
            "activities": [
                "Describe computer systems, their meaning, types, functions and significance.",
                "Describe computer hardware, its components, functions and computer generations.",
                "Describe computer software, its types and functions.",
                "Demonstrate safe handling, management, cleanliness and maintenance of computer systems.",
                "Demonstrate data backup and use of computer utilities."
            ]
        },
        {
            "main_competence": "1.0",
            "specific_competence": "1.3 Demonstrate mastery of maintenance and troubleshooting of computer systems",
            "activities": [
                "Install simple computer software.",
                "Organise computer files using different operating systems such as Windows and Linux."
            ]
        },
        {
            "main_competence": "2.0",
            "specific_competence": "2.1 Demonstrate mastery of the basic principles of problem solving (concept of problem solving, steps of problem solving, concept of algorithms)",
            "activities": [
                "Describe steps involved in solving problems using computers.",
                "Demonstrate understanding of algorithms.",
                "Design and present a simple algorithm using flowcharts and pseudocode."
            ]
        }
    ],

    "Form II": [
        {
            "main_competence": "1.0",
            "specific_competence": "1.5 Demonstrate mastery of the Internet, and basics of cyber security",
            "activities": [
                "Describe the concepts of the Internet and cybersecurity, including ethics, security and privacy.",
                "Use Internet services to search for information and access the World Wide Web and electronic mail.",
                "Identify cybersecurity threats and appropriate countermeasures.",
                "Evaluate ethical issues, principles and practices related to cybersecurity.",
                "Apply basic cybersecurity measures, including strong passwords, safe browsing and netiquette."
            ]
        },
        {
            "main_competence": "2.0",
            "specific_competence": "2.2 Demonstrate an understanding of basic principles of computer programming (using an appropriate structured programming language such as C, python, etc.)",
            "activities": [
                "Describe programming languages, their categories, paradigms and general structures.",
                "Describe programming tools, including compilers, interpreters, text editors, IDEs and debuggers.",
                "Install and configure selected programming language tools.",
                "Write, compile, run and debug simple computer programs.",
                "Use variables, constants, data types, operators and expressions.",
                "Use programming syntax and constructs to write branching programs.",
                "Debug computer programs."
            ]
        }
    ],

    "Form III": [
        {
            "main_competence": "2.0",
            "specific_competence": "2.3 Demonstrate an understanding of the basic principles of computer architecture",
            "activities": [
                "Describe digital data representation, number systems, data types and character coding such as Unicode and ASCII.",
                "Represent numbers in binary, octal, decimal and hexadecimal number systems.",
                "Convert numbers between different number systems.",
                "Perform binary addition and subtraction."
            ]
        },
        {
            "main_competence": "2.0",
            "specific_competence": "2.2 Demonstrate an understanding of basic principles of computer programming (using an appropriate structured programming language such as C, python, etc.)",
            "activities": [
                "Write programs using iteration, functions, arrays and strings.",
                "Use the scope of variables in computer programs.",
                "Test and debug programs involving iteration, arrays, strings, branching and functions.",
                "Appraise the usefulness of developed computer programs."
            ]
        },
        {
            "main_competence": "2.0",
            "specific_competence": "2.4 Demonstrate an understanding of the basics of computer networks",
            "activities": [
                "Describe computer networks, including their meaning, modes, media and components.",
                "Design a simple computer network using a suitable network topology.",
                "Create a simple network involving topology, data transmission mode and transmission media."
            ]
        },
        {
            "main_competence": "3.0",
            "specific_competence": "3.1 Demonstrate the mastery of basic principles of databases and database management systems",
            "activities": [
                "Describe data and information.",
                "Manage simple data by creating, storing, retrieving and checking data quality.",
                "Describe databases and database management systems.",
                "Design a simple database.",
                "Create a database using selected software such as Microsoft Access."
            ]
        }
    ],

    "Form IV": [
        {
            "main_competence": "1.0",
            "specific_competence": "1.4 Demonstrate mastery of basics of system administration",
            "activities": [
                "Maintain desktop computers, laptops, tablets and mobile devices.",
                "Create, delete and disable user accounts.",
                "Create, modify and reset user passwords.",
                "Provide basic user support and manage computer peripherals.",
                "Apply troubleshooting tools and techniques.",
                "Use a selected operating system to perform system administration tasks."
            ]
        },
        {
            "main_competence": "2.0",
            "specific_competence": "2.5 Demonstrate mastery of basic principles of web development (HTML, CSS, and JavaScript)",
            "activities": [
                "Describe the background of HTML and selected web technologies, including CSS and JavaScript.",
                "Install and configure tools for interpreting CSS and JavaScript, such as a web browser.",
                "Create webpages using HTML, CSS and JavaScript.",
                "Publish a website.",
                "Appraise a published website."
            ]
        },
        {
            "main_competence": "2.0",
            "specific_competence": "2.6 Demonstrate mastery of basic principles of mobile App",
            "activities": [
                "Create a mobile application using the syntax of a selected programming language.",
                "Publish a mobile application.",
                "Appraise the effectiveness of a published mobile application."
            ]
        },
        {
            "main_competence": "3.0",
            "specific_competence": "3.2 Demonstrate the mastery of the basic principles of data analysis (data collection, pre-processing, processing, visualization, interpretation)",
            "activities": [
                "Describe the principles of data analysis, including data collection, preprocessing, processing, visualization and interpretation.",
                "Analyse simple datasets using selected tools such as spreadsheets or statistical software."
            ]
        }
    ]
}


def get_tie_curriculum(class_name: str):
    """Return verified curriculum entries for a selected class."""
    if not class_name:
        return []

    return CURRICULUM.get(class_name.strip(), [])


def get_main_competence(code: str):
    """Return the official main competence wording."""
    return MAIN_COMPETENCES.get(code, code)



def get_tie_curriculum_context(level: str, class_name: str, subject: str):
    """
    Return verified curriculum context for any registered
    education level, class and subject.
    """

    # First, use the universal verified curriculum registry.
    context = get_curriculum_context(
        level,
        class_name,
        subject
    )

    if context:
        return context

    # Backward-compatible fallback for the original
    # Computer Science curriculum.
    if (
        (level or "").strip().lower() not in {
            "ordinary level (o-level)",
            "o-level",
            "ordinary level"
        }
        or (subject or "").strip().lower() != "computer science"
    ):
        return ""

    entries = get_tie_curriculum(class_name)

    if not entries:
        return ""

    lines = [
        "VERIFIED TIE COMPUTER SCIENCE CURRICULUM",
        "Source: " + TIE_SYLLABUS_REFERENCE,
        "Use the following official curriculum entries for this class.",
        "Preserve the official competence wording. Do not invent entries."
    ]

    for entry in entries:
        main_code = entry["main_competence"]

        lines.append(
            "\nMAIN COMPETENCE: "
            + main_code + " "
            + get_main_competence(main_code)
        )

        lines.append(
            "SPECIFIC COMPETENCE: "
            + entry["specific_competence"]
        )

        lines.append("LEARNING ACTIVITIES:")

        for activity in entry["activities"]:
            lines.append("- " + activity)

    return "\n".join(lines)




def append_tie_reference(
    references: str,
    level: str,
    subject: str,
    class_name: str = None,
):
    """
    Append the verified source for the exact registered
    curriculum without duplicating it.
    """

    existing = (references or "").strip()

    # Find the exact registered curriculum.
    record = None

    if class_name:
        record = get_curriculum(level, class_name, subject)

    if record:
        source = record.get("source", "")

        if source and source.lower() not in existing.lower():
            existing = (
                existing + "\n\n" + source
                if existing else source
            )

        return existing

    # Preserve the original Computer Science fallback.
    if (
        (level or "").strip().lower() in {
            "ordinary level (o-level)",
            "o-level",
            "ordinary level"
        }
        and (subject or "").strip().lower() == "computer science"
    ):
        if TIE_SYLLABUS_REFERENCE.lower() not in existing.lower():
            existing = (
                existing + "\n\n" + TIE_SYLLABUS_REFERENCE
                if existing else TIE_SYLLABUS_REFERENCE
            )

    return existing


# ============================================================
# GENERAL VERIFIED CURRICULUM REGISTRY
# ============================================================

CURRICULUM_REGISTRY = {}


def normalize_curriculum_key(value: str) -> str:
    return " ".join((value or "").strip().lower().split())


def register_curriculum(
    level,
    class_name,
    subject,
    source,
    publication_year,
    framework,
    main_competences=None,
    entries=None,
    curriculum_data=None,
):
    """
    Register an officially verified curriculum dataset.

    Supports both the existing competence-based structure and
    other curriculum structures such as topics, learning outcomes,
    modules, strands and subtopics.
    """

    key = (
        normalize_curriculum_key(level),
        normalize_curriculum_key(class_name),
        normalize_curriculum_key(subject),
    )

    CURRICULUM_REGISTRY[key] = {
        "level": level,
        "class_name": class_name,
        "subject": subject,
        "source": source,
        "publication_year": publication_year,
        "framework": framework,
        "verification_status": "verified",
        "main_competences": main_competences or {},
        "entries": entries or [],
        "curriculum_data": curriculum_data,
    }


def get_curriculum(level, class_name, subject):
    key = (
        normalize_curriculum_key(level),
        normalize_curriculum_key(class_name),
        normalize_curriculum_key(subject),
    )

    return CURRICULUM_REGISTRY.get(key)


def _format_curriculum_data(data, indent=0):
    """Format different curriculum structures for AI context."""

    prefix = " " * indent
    lines = []

    if isinstance(data, dict):
        for key, value in data.items():
            label = str(key).replace("_", " ").replace("-", " ").title()

            if isinstance(value, (dict, list)):
                lines.append(prefix + label + ":")
                lines.extend(
                    _format_curriculum_data(value, indent + 2)
                )
            else:
                lines.append(
                    prefix + label + ": " + str(value)
                )

    elif isinstance(data, list):
        for item in data:
            if isinstance(item, (dict, list)):
                lines.append(prefix + "-")
                lines.extend(
                    _format_curriculum_data(item, indent + 2)
                )
            else:
                lines.append(prefix + "- " + str(item))

    elif data is not None:
        lines.append(prefix + str(data))

    return lines


def get_curriculum_context(level, class_name, subject):
    """Build AI context from any registered verified curriculum."""

    record = get_curriculum(level, class_name, subject)

    if not record:
        return ""

    lines = [
        "VERIFIED CURRICULUM",
        "Level: " + record["level"],
        "Class: " + record["class_name"],
        "Subject: " + record["subject"],
        "Source: " + str(record["source"]),
        "Publication year: " + str(record["publication_year"]),
        "Framework: " + str(record["framework"]),
        "Verification status: VERIFIED",
        (
            "Preserve official curriculum wording. "
            "Do not invent or replace official curriculum content."
        ),
    ]

    # Flexible structure for other curriculum frameworks.
    curriculum_data = record.get("curriculum_data")

    if curriculum_data is not None:
        lines.append("\nOFFICIAL CURRICULUM CONTENT:")
        lines.extend(
            _format_curriculum_data(curriculum_data)
        )

    else:
        # Backward-compatible structure for existing datasets.
        for code, description in record["main_competences"].items():
            lines.append(
                "\nMAIN COMPETENCE: " + str(code) + " " + str(description)
            )

        for entry in record["entries"]:
            if entry.get("main_competence"):
                lines.append(
                    "\nMAIN COMPETENCE CODE: "
                    + str(entry["main_competence"])
                )

            if entry.get("specific_competence"):
                lines.append(
                    "SPECIFIC COMPETENCE: "
                    + str(entry["specific_competence"])
                )

            if entry.get("activities"):
                lines.append("LEARNING ACTIVITIES:")
                for activity in entry["activities"]:
                    lines.append("- " + str(activity))

    return "\n".join(lines)


# Register the existing verified Computer Science dataset.
# Existing API and frontend compatibility are preserved.

for form in ["Form I", "Form II", "Form III", "Form IV"]:
    register_curriculum(
        level="Ordinary Level (O-Level)",
        class_name=form,
        subject="Computer Science",
        source=TIE_SYLLABUS_REFERENCE,
        publication_year=2023,
        framework="Tanzanian Competence-Based Education",
        main_competences=MAIN_COMPETENCES,
        entries=CURRICULUM[form],
    )
