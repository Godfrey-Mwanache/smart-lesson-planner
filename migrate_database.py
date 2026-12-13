from sqlalchemy import text
from database import engine

ADMIN_EMAIL = "godfrey1.mw@gmail.com"

engine.echo = False

print("Starting Smart Lesson Planner database migration...")
print("Checking existing data before making changes...")

with engine.begin() as connection:

    # --------------------------------------------------------
    # 1. SAFETY CHECKS
    # --------------------------------------------------------

    user_count = connection.execute(
        text('SELECT COUNT(*) FROM "user"')
    ).scalar_one()

    lesson_count = connection.execute(
        text('SELECT COUNT(*) FROM lessonplan')
    ).scalar_one()

    null_json_count = connection.execute(
        text("""
            SELECT COUNT(*)
            FROM lessonplan
            WHERE tpack_ict_activities IS NULL
               OR lesson_stages IS NULL
        """)
    ).scalar_one()

    orphan_count = connection.execute(
        text("""
            SELECT COUNT(*)
            FROM lessonplan lp
            LEFT JOIN "user" u ON lp.user_id = u.id
            WHERE lp.user_id IS NULL OR u.id IS NULL
        """)
    ).scalar_one()

    if null_json_count > 0:
        raise RuntimeError(
            "Migration stopped: existing lesson plans contain NULL JSON data."
        )

    if orphan_count > 0:
        raise RuntimeError(
            "Migration stopped: lesson plans with missing owners were found."
        )

    print(f"Existing users: {user_count}")
    print(f"Existing lesson plans: {lesson_count}")
    print("JSON data check passed.")
    print("Lesson ownership check passed.")

    # --------------------------------------------------------
    # 2. UPDATE USER TABLE
    # --------------------------------------------------------

    user_columns = [
        """
        ALTER TABLE "user"
        ADD COLUMN IF NOT EXISTS email_verified
        BOOLEAN NOT NULL DEFAULT FALSE
        """,
        """
        ALTER TABLE "user"
        ADD COLUMN IF NOT EXISTS role
        VARCHAR NOT NULL DEFAULT 'teacher'
        """,
        """
        ALTER TABLE "user"
        ADD COLUMN IF NOT EXISTS lesson_plan_credits
        INTEGER NOT NULL DEFAULT 0
        """,
        """
        ALTER TABLE "user"
        ADD COLUMN IF NOT EXISTS scheme_credits
        INTEGER NOT NULL DEFAULT 0
        """,
        """
        ALTER TABLE "user"
        ADD COLUMN IF NOT EXISTS subscription_started_at
        TIMESTAMPTZ NULL
        """,
        """
        ALTER TABLE "user"
        ADD COLUMN IF NOT EXISTS subscription_expires_at
        TIMESTAMPTZ NULL
        """,
        """
        ALTER TABLE "user"
        ADD COLUMN IF NOT EXISTS created_at
        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        """
    ]

    for statement in user_columns:
        connection.execute(text(statement))

    # Ensure the designated account is the sole administrator.
    connection.execute(
        text("""
            UPDATE "user"
            SET role = 'teacher'
            WHERE role = 'admin'
              AND LOWER(email) <> :admin_email
        """),
        {"admin_email": ADMIN_EMAIL}
    )

    admin_result = connection.execute(
        text("""
            UPDATE "user"
            SET role = 'admin'
            WHERE LOWER(email) = :admin_email
        """),
        {"admin_email": ADMIN_EMAIL}
    )

    admin_found = admin_result.rowcount > 0

    connection.execute(
        text("""
            CREATE INDEX IF NOT EXISTS ix_user_role
            ON "user" (role)
        """)
    )

    print("User table updated.")

    # --------------------------------------------------------
    # 3. UPDATE LESSON PLAN TABLE
    # --------------------------------------------------------

    lesson_columns = [
        """
        ALTER TABLE lessonplan
        ADD COLUMN IF NOT EXISTS class_name VARCHAR NULL
        """,
        """
        ALTER TABLE lessonplan
        ADD COLUMN IF NOT EXISTS start_time VARCHAR NULL
        """,
        """
        ALTER TABLE lessonplan
        ADD COLUMN IF NOT EXISTS end_time VARCHAR NULL
        """,
        """
        ALTER TABLE lessonplan
        ADD COLUMN IF NOT EXISTS registered_boys
        INTEGER NOT NULL DEFAULT 0
        """,
        """
        ALTER TABLE lessonplan
        ADD COLUMN IF NOT EXISTS registered_girls
        INTEGER NOT NULL DEFAULT 0
        """,
        """
        ALTER TABLE lessonplan
        ADD COLUMN IF NOT EXISTS present_boys
        INTEGER NOT NULL DEFAULT 0
        """,
        """
        ALTER TABLE lessonplan
        ADD COLUMN IF NOT EXISTS present_girls
        INTEGER NOT NULL DEFAULT 0
        """,
        """
        ALTER TABLE lessonplan
        ADD COLUMN IF NOT EXISTS created_at
        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        """
    ]

    for statement in lesson_columns:
        connection.execute(text(statement))

    # Align existing JSON columns with the current models.
    connection.execute(
        text("""
            ALTER TABLE lessonplan
            ALTER COLUMN tpack_ict_activities SET NOT NULL
        """)
    )

    connection.execute(
        text("""
            ALTER TABLE lessonplan
            ALTER COLUMN lesson_stages SET NOT NULL
        """)
    )

    print("LessonPlan table updated.")

    # --------------------------------------------------------
    # 4. VERIFY RESULTS BEFORE COMMIT
    # --------------------------------------------------------

    verified_users = connection.execute(
        text('SELECT COUNT(*) FROM "user"')
    ).scalar_one()

    verified_lessons = connection.execute(
        text('SELECT COUNT(*) FROM lessonplan')
    ).scalar_one()

    unverified_users = connection.execute(
        text('SELECT COUNT(*) FROM "user" WHERE email_verified = FALSE')
    ).scalar_one()

    verified_admin = connection.execute(
        text("""
            SELECT COUNT(*)
            FROM "user"
            WHERE LOWER(email) = :admin_email
              AND role = 'admin'
        """),
        {"admin_email": ADMIN_EMAIL}
    ).scalar_one()

    print("\n========== MIGRATION VERIFICATION ==========")
    print("Users preserved:", verified_users)
    print("Lesson plans preserved:", verified_lessons)
    print("Users requiring email verification:", unverified_users)
    print("Designated administrator accounts:", verified_admin)

    if verified_users != user_count:
        raise RuntimeError("User count changed unexpectedly.")

    if verified_lessons != lesson_count:
        raise RuntimeError("Lesson plan count changed unexpectedly.")

    if not admin_found:
        print(
            "WARNING: The designated administrator account was not found. "
            "No administrator role was assigned."
        )

print("\nDATABASE MIGRATION COMMITTED SUCCESSFULLY.")
print("Existing users, passwords and lesson plans were preserved.")
