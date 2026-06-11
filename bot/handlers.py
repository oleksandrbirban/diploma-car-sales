from telegram import Update
from telegram.ext import ContextTypes, ConversationHandler

from users_store import (
    authenticate_user,
    find_user_by_chat_id,
    link_chat_to_user,
    logout_chat,
)

EMAIL, PASSWORD = range(2)

ROLE_LABELS = {
    "client": "Клієнт",
    "manager": "Менеджер",
    "admin": "Адмін",
}


HELP_TEXT = """📖 Довідка — АвтоКаталог бот

Команди:
/help — ця довідка
/login — вхід (email + пароль, як на сайті)
/logout — вийти з бота
/me — мій профіль
/cancel — скасувати вхід під час /login
"""


async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user = find_user_by_chat_id(update.effective_chat.id)
    text = HELP_TEXT

    if user:
        role = ROLE_LABELS.get(user.get("role"), user.get("role"))
        text += (
            f"\n\nВи увійшли: {user.get('full_name')}\n"
            f"Роль: {role}"
        )
    else:
        text += "\n\nЗараз ви не увійшли. Використайте /login"

    await update.message.reply_text(text)


async def start_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    chat_id = update.effective_chat.id
    logged_in = find_user_by_chat_id(chat_id)

    if logged_in:
        role = ROLE_LABELS.get(logged_in.get("role"), logged_in.get("role"))
        text = (
            f"Вітаємо, {logged_in.get('full_name')}!\n"
            f"Роль: {role}\n"
            f"Email: {logged_in.get('email')}\n\n"
            "Команди: /me /logout /help"
        )
    else:
        text = (
            "Вітаємо в боті АвтоКаталог!\n\n"
            "Увійдіть тими ж даними, що й на сайті: /login\n"
            "Довідка: /help"
        )

    await update.message.reply_text(text)


async def me_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user = find_user_by_chat_id(update.effective_chat.id)
    if not user:
        await update.message.reply_text("Спочатку увійдіть: /login")
        return

    role = ROLE_LABELS.get(user.get("role"), user.get("role"))
    await update.message.reply_text(
        f"ПІБ: {user.get('full_name')}\n"
        f"Email: {user.get('email')}\n"
        f"Телефон: {user.get('phone')}\n"
        f"Роль: {role}"
    )


async def login_start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    if find_user_by_chat_id(update.effective_chat.id):
        await update.message.reply_text("Ви вже увійшли. /logout — щоб вийти.")
        return ConversationHandler.END

    context.user_data.pop("login_email", None)
    await update.message.reply_text(
        "Вхід (як на сайті)\n\nВведіть email:"
    )
    return EMAIL


async def login_email(update: Update, context: ContextTypes.DEFAULT_TYPE):
    email = update.message.text.strip().lower()
    if "@" not in email:
        await update.message.reply_text("Некоректний email. Спробуйте ще раз:")
        return EMAIL

    context.user_data["login_email"] = email
    await update.message.reply_text("Введіть пароль:")
    return PASSWORD


async def login_password(update: Update, context: ContextTypes.DEFAULT_TYPE):
    email = context.user_data.get("login_email", "")
    password = update.message.text

    try:
        await update.message.delete()
    except Exception:
        pass

    ok, user, error = authenticate_user(email, password)
    context.user_data.pop("login_email", None)

    if not ok:
        await update.message.reply_text(f"❌ {error}\n\nСпробуйте знову: /login")
        return ConversationHandler.END

    linked, message = link_chat_to_user(user, update.effective_chat.id)
    if linked:
        role = ROLE_LABELS.get(user.get("role"), user.get("role"))
        await update.message.reply_text(
            f"✅ {message}\nРоль: {role}\n\n"
            "Тепер вам надходитимуть сповіщення в Telegram."
        )
    else:
        await update.message.reply_text(f"❌ {message}")

    return ConversationHandler.END


async def logout_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    ok, message = logout_chat(update.effective_chat.id)
    if ok:
        await update.message.reply_text(f"✅ {message}")
    else:
        await update.message.reply_text(f"ℹ️ {message}")


async def cancel_login(update: Update, context: ContextTypes.DEFAULT_TYPE):
    context.user_data.pop("login_email", None)
    await update.message.reply_text("Вхід скасовано.")
    return ConversationHandler.END
