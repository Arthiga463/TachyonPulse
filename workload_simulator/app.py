from fastapi import FastAPI
import asyncio
import time

app = FastAPI(title="TachyonPulse")


@app.get("/")
def home():
    return {"message": "TachyonPulse is running!"}


@app.get("/slow")
async def slow_task():
    await asyncio.sleep(2)
    return {"message": "Slow task completed"}


@app.get("/blocking")
async def blocking_task():
    time.sleep(0.05)
    return {"message": "Blocking task completed"}