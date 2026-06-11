import bcrypt
import pymysql
from pymysql.cursors import DictCursor

from config import db_config


def get_connection():
    return pymysql.connect(**db_config, cursorclass=DictCursor)


def _map_user(row):
    if not row:
        return None
    created = row.get("created_at")
    if created is not None and hasattr(created, "isoformat"):
        created = created.isoformat()
    return {
        "id": row["id"],
        "email": row["email"],
        "password_hash": row["password_hash"],
        "full_name": row["full_name"],
        "phone": row["phone"],
        "role": row["role"],
        "telegram_chat_id": row["telegram_chat_id"],
        "created_at": created,
    }


def find_user_by_email(email: str):
    email = email.strip().lower()
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM users WHERE LOWER(email) = %s", (email,))
            return _map_user(cur.fetchone())
    finally:
        conn.close()


def find_user_by_chat_id(chat_id: int):
    chat_id = str(chat_id)
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM users WHERE telegram_chat_id = %s", (chat_id,))
            return _map_user(cur.fetchone())
    finally:
        conn.close()


def authenticate_user(email: str, password: str):
    user = find_user_by_email(email)
    if not user:
        return False, None, "Невірний email або пароль"

    try:
        match = bcrypt.checkpw(
            password.encode("utf-8"),
            user["password_hash"].encode("utf-8"),
        )
    except Exception:
        return False, None, "Невірний email або пароль"

    if not match:
        return False, None, "Невірний email або пароль"

    return True, user, None


def link_chat_to_user(user: dict, chat_id: int):
    chat_str = str(chat_id)
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE users SET telegram_chat_id = NULL WHERE telegram_chat_id = %s AND id <> %s",
                (chat_str, user["id"]),
            )
            cur.execute(
                "UPDATE users SET telegram_chat_id = %s WHERE id = %s",
                (chat_str, user["id"]),
            )
            if cur.rowcount == 0:
                conn.rollback()
                return False, "Користувача не знайдено"
            conn.commit()
        updated = find_user_by_chat_id(chat_id)
        if not updated:
            return False, "Користувача не знайдено"
        return True, f"Вхід виконано: {updated['full_name']} ({updated['email']})"
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def logout_chat(chat_id: int):
    chat_str = str(chat_id)
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT * FROM users WHERE telegram_chat_id = %s",
                (chat_str,),
            )
            found = _map_user(cur.fetchone())
            if not found:
                return False, "Ви не увійшли в бот"
            cur.execute(
                "UPDATE users SET telegram_chat_id = NULL WHERE telegram_chat_id = %s",
                (chat_str,),
            )
            conn.commit()
        return True, f"Вихід виконано. До зустрічі, {found['full_name']}!"
    finally:
        conn.close()
