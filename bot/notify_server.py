from aiohttp import web
from telegram import Bot

from config import BOT_TOKEN


async def handle_notify(request: web.Request):
    try:
        body = await request.json()
    except Exception:
        return web.json_response({"error": "Invalid JSON"}, status=400)

    text = body.get("text", "").strip()
    chat_ids = body.get("chat_ids", [])

    if not text:
        return web.json_response({"error": "text required"}, status=400)
    if not chat_ids:
        return web.json_response({"ok": True, "sent": 0})

    if not BOT_TOKEN:
        print("[telegram] BOT_TOKEN not set, skip send")
        return web.json_response({"ok": True, "sent": 0, "skipped": True})

    bot = Bot(BOT_TOKEN)
    sent = 0
    errors = []

    for chat_id in chat_ids:
        try:
            await bot.send_message(chat_id=str(chat_id), text=text)
            sent += 1
        except Exception as err:
            errors.append({"chat_id": chat_id, "error": str(err)})
            print(f"[telegram] Failed {chat_id}: {err}")

    return web.json_response({"ok": True, "sent": sent, "errors": errors})


def create_app():
    app = web.Application()
    app.router.add_post("/notify", handle_notify)
    app.router.add_get("/health", lambda r: web.json_response({"ok": True}))
    return app
