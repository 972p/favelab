from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE users ADD COLUMN username VARCHAR"))
        print("username column added")
    except Exception as e:
        print("username already exists:", e)
    try:
        conn.execute(text("ALTER TABLE users ADD COLUMN badges VARCHAR DEFAULT ''"))
        print("badges column added")
    except Exception as e:
        print("badges already exists:", e)
    conn.commit()

print("Migration complete")
