
import asyncio

# Store detected blocking events
blocking_events = []


async def monitor_event_loop_lag(
    interval=0.01,
    threshold=0.05
):
    """Monitor and record event-loop delays."""

    loop = asyncio.get_running_loop()
    expected_time = loop.time() + interval

    while True:
        await asyncio.sleep(interval)

        current_time = loop.time()
        lag = max(0, current_time - expected_time)

        if lag >= threshold:
            event = {
                "type": "event_loop_blocking",
                "delay_ms": round(lag * 1000, 2),
                "threshold_ms": threshold * 1000
            }

            blocking_events.append(event)

            # Keep only the latest 100 events
            if len(blocking_events) > 100:
                blocking_events.pop(0)

            print(
                f"WARNING: Event-loop blocking detected! "
                f"Delay: {lag * 1000:.2f} ms"
            )

        expected_time = current_time + interval


def get_blocking_events():
    """Return recorded blocking events."""
    return blocking_events.copy()
