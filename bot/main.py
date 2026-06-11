import asyncio

from aiohttp import web
from telegram.ext import Application, CommandHandler, ConversationHandler, MessageHandler, filters

from config import BOT_TOKEN, NOTIFY_PORT
from handlers import (
    EMAIL,
    PASSWORD,
    cancel_login,
    login_email,
    login_password,
    login_start,
    logout_command,
    me_command,
    help_command,
    start_command,
)
from notify_server import create_app


async def run_notify_server():
    app = create_app()
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", NOTIFY_PORT)
    await site.start()
    print(f"Notify API: http://127.0.0.1:{NOTIFY_PORT}/notify")


def build_telegram_app():
    tg_app = Application.builder().token(BOT_TOKEN).build()

    login_handler = ConversationHandler(
        entry_points=[CommandHandler("login", login_start)],
        states={
            EMAIL: [MessageHandler(filters.TEXT & ~filters.COMMAND, login_email)],
            PASSWORD: [MessageHandler(filters.TEXT & ~filters.COMMAND, login_password)],
        },
        fallbacks=[CommandHandler("cancel", cancel_login)],
    )

    tg_app.add_handler(CommandHandler("start", start_command))
    tg_app.add_handler(CommandHandler("help", help_command))
    tg_app.add_handler(login_handler)
    tg_app.add_handler(CommandHandler("logout", logout_command))
    tg_app.add_handler(CommandHandler("me", me_command))

    return tg_app


async def main():
    await run_notify_server()
    stop_event = asyncio.Event()

    if not BOT_TOKEN:
        print("Warning: TELEGRAM_BOT_TOKEN empty — працює лише Notify API")
        await stop_event.wait()
        return

    tg_app = build_telegram_app()

    print("Telegram bot: polling started")
    await tg_app.initialize()
    await tg_app.start()
    await tg_app.updater.start_polling(drop_pending_updates=True)

    try:
        await stop_event.wait()
    finally:
        await tg_app.updater.stop()
        await tg_app.stop()
        await tg_app.shutdown()


if __name__ == "__main__":
    asyncio.run(main())
