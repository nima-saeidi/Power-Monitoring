import asyncio
import logging
from typing import Coroutine

logger = logging.getLogger("main_api")

_background_tasks: set[asyncio.Task] = set()


def fire_and_forget(coro: Coroutine) -> asyncio.Task:
    task = asyncio.create_task(coro)
    _background_tasks.add(task)

    def _on_done(t: asyncio.Task) -> None:
        _background_tasks.discard(t)
        if t.cancelled():
            return
        exc = t.exception()
        if exc:
            logger.error(f"Background task {t.get_coro()} failed: {exc}", exc_info=exc)

    task.add_done_callback(_on_done)
    return task
