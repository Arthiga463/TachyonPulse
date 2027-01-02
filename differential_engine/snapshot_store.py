
import json
import uuid
from datetime import datetime
from pathlib import Path


SNAPSHOT_DIR = Path(__file__).resolve().parent.parent / "snapshots"


def save_snapshot(snapshot):
    """Save a profiler snapshot as a JSON file."""

    SNAPSHOT_DIR.mkdir(parents=True, exist_ok=True)

    snapshot_id = str(uuid.uuid4())

    snapshot_data = {
        "snapshot_id": snapshot_id,
        "captured_at": datetime.now().astimezone().isoformat(),
        "data": snapshot
    }

    file_path = SNAPSHOT_DIR / f"{snapshot_id}.json"

    with open(file_path, "w", encoding="utf-8") as file:
        json.dump(snapshot_data, file, indent=4)

    return snapshot_data


def list_snapshots():
    """Return all saved profiler snapshots."""

    if not SNAPSHOT_DIR.exists():
        return []

    snapshots = []

    for file_path in SNAPSHOT_DIR.glob("*.json"):
        with open(file_path, "r", encoding="utf-8") as file:
            snapshots.append(json.load(file))

    return sorted(
        snapshots,
        key=lambda item: item["captured_at"]
    )


def load_snapshot(snapshot_id):
    """Load one saved profiler snapshot."""

    file_path = SNAPSHOT_DIR / f"{snapshot_id}.json"

    if not file_path.exists():
        return None

    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)
