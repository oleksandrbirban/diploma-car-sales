import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()
load_dotenv(Path(__file__).resolve().parent.parent / "backend" / ".env")

BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
NOTIFY_PORT = int(os.getenv("NOTIFY_PORT", "8000"))

db_config = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", "3306")),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", "auto_sales"),
    "charset": "utf8mb4",
}
