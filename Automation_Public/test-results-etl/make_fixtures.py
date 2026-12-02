import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


def make_fixtures(destination):
    guides = Path(__file__).with_name("fixtures")
    for index in (1, 2):
        folder = destination / f"studio-run-{index:02}"
        folder.mkdir(parents=True, exist_ok=True)
        if (folder / "READY").exists():
            continue
        result = json.loads((guides / "run.json").read_text(encoding="utf-8"))
        result["stop"] += 30 * index
        files = {
            "device.json": json.dumps({"label": f"Panel-{index}", "release": "demo-3", "link": "lab"}),
            "jmeter/samples.csv": (guides / "samples.csv").read_bytes(),
            "allure/palette-result.json": json.dumps(result),
            "allure/run-note.txt": "Synthetic palette verification completed.",
            "allure/first-attempt.txt": "Synthetic display was warming up.",
            "logs/bootstrap.log": f"Demo panel {index} ready",
            "logs/palette-11.log": f"metric render-rate {22 + index} frames/s\nmetric stream-rate {920 + index * 75} kbps\n",
        }
        pending = folder / "bundle.tmp"
        with ZipFile(pending, "w") as archive:
            for name, value in files.items():
                # Fixed ZIP metadata makes regenerated fixture archives byte-identical.
                info = ZipInfo(name)
                archive.writestr(info, value, compress_type=ZIP_DEFLATED)
        pending.replace(folder / "bundle.zip")
        (folder / "READY").touch()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate fictional ETL input bundles")
    parser.add_argument("destination", type=Path, nargs="?", default=Path("demo-runs"))
    make_fixtures(parser.parse_args().destination)
