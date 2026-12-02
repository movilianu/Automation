import argparse
import csv
import hashlib
import io
import json
import os
from pathlib import Path
from zipfile import ZipFile

from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import Session

from models import Attachment, Device, Execution, Metric, RunLog, Step, SuiteRun

DATABASE_URL = os.environ.get("MICA_DATABASE_URL", "sqlite:///demo.sqlite3")
MAX_MEMBER_BYTES = 2 * 1024 * 1024
MAX_BUNDLE_BYTES = 24 * 1024 * 1024


def read_bundle(path):
    if path.stat().st_size > MAX_BUNDLE_BYTES:
        raise ValueError(f"{path.name}: archive exceeds demo size limit")
    archive_data = path.read_bytes()
    with ZipFile(io.BytesIO(archive_data)) as archive:
        members = archive.infolist()
        if sum(item.file_size for item in members) > MAX_BUNDLE_BYTES:
            raise ValueError(f"{path.name}: expanded archive exceeds demo size limit")
        if any(item.file_size > MAX_MEMBER_BYTES for item in members):
            raise ValueError(f"{path.name}: member exceeds demo size limit")
        names = [item.filename for item in members if not item.is_dir()]
        if len(set(names)) != len(names):
            raise ValueError(f"{path.name}: duplicate archive member")
        return hashlib.sha256(archive_data).hexdigest(), {name: archive.read(name) for name in names}


def elapsed(item):
    return max(0, item.get("stop", 0) - item.get("start", 0))


def attachments(session, data, execution, entries, step_id=None):
    for entry in entries:
        source = "allure/" + entry["source"]
        session.add(Attachment(execution_id=execution, step_id=step_id, name=entry["name"],
                               contents=data[source]))


def persist_steps(session, data, execution, steps, parent_id=None):
    for sequence, item in enumerate(steps):
        step = Step(execution_id=execution, parent_id=parent_id, sequence=sequence,
                    label=item["name"], status=item["status"], elapsed_ms=elapsed(item))
        session.add(step)
        session.flush()
        attachments(session, data, execution, item.get("attachments", []), step.id)
        persist_steps(session, data, execution, item.get("steps", []), step.id)


def import_allure(session, run, archive, archive_name):
    item = json.loads(archive[archive_name])
    result = Execution(
        run_id=run.id, external_key=item["uuid"], case_name=item["name"],
        source="allure", status=item["status"], elapsed_ms=elapsed(item),
    )
    session.add(result)
    session.flush()
    attachments(session, archive, result.id, item.get("attachments", []))
    persist_steps(session, archive, result.id, item.get("steps", []))
    return result


def import_jmeter(session, run, raw):
    rows = csv.DictReader(io.StringIO(raw.decode("utf-8-sig"), newline=""))
    if not {"label", "elapsed", "success"}.issubset(rows.fieldnames or []):
        raise ValueError("JMeter CSV must include label, elapsed and success")
    for number, row in enumerate(rows):
        session.add(Execution(
            run_id=run.id, source="jmeter", external_key=str(number), case_name=row["label"],
            status="passed" if row["success"].lower() == "true" else "failed",
            elapsed_ms=int(row["elapsed"]),
        ))


def import_logs(session, run, archive, allure_ids):
    for name, raw in archive.items():
        if not name.startswith("logs/") or not name.endswith(".log"):
            continue
        execution = allure_ids.get(Path(name).stem)
        contents = raw.decode("utf-8", errors="replace").replace("\x00", "")
        session.add(RunLog(run_id=run.id, execution_id=execution, name=name, contents=contents))
        if execution is None:
            continue
        for line in contents.splitlines():
            if line.startswith("metric "):
                key, value, unit = line.removeprefix("metric ").split()
                session.add(Metric(execution_id=execution, name=key, unit=unit, value=float(value)))


def import_run(engine, folder):
    digest, archive = read_bundle(folder / "bundle.zip")
    properties = json.loads(archive["device.json"])
    result_files = [
        name for name in sorted(archive)
        if name.startswith("allure/") and name.endswith("-result.json")
    ]
    samples = archive.get("jmeter/samples.csv")
    if not result_files and samples is None:
        raise ValueError("expected Allure results or a JMeter CSV")
    with Session(engine) as session, session.begin():
        existing = session.scalar(select(SuiteRun).where(SuiteRun.run_key == folder.name))
        if existing:
            if existing.digest != digest:
                raise ValueError("published run changed; use a new run directory")
            return False
        device = session.scalar(select(Device).where(Device.label == properties["label"]))
        if device is None:
            device = Device(label=properties["label"], properties=properties)
            session.add(device)
            session.flush()
        run = SuiteRun(run_key=folder.name, digest=digest, device_id=device.id)
        session.add(run)
        session.flush()
        allure_ids = {}
        for name in result_files:
            result = import_allure(session, run, archive, name)
            allure_ids[result.external_key] = result.id
        if samples is not None:
            import_jmeter(session, run, samples)
        import_logs(session, run, archive, allure_ids)
        return True


def report(engine):
    with Session(engine) as session:
        return session.execute(
            select(Execution.source, Execution.status, func.count(), func.avg(Execution.elapsed_ms))
            .group_by(Execution.source, Execution.status)
            .order_by(Execution.source, Execution.status)
        ).all()


def main():
    parser = argparse.ArgumentParser(description="Import sealed local test run directories")
    parser.add_argument("results", type=Path)
    arguments = parser.parse_args()
    engine = create_engine(DATABASE_URL)
    failed = False
    for folder in sorted(arguments.results.iterdir()):
        if folder.is_dir() and (folder / "READY").is_file():
            try:
                print(folder.name, "imported" if import_run(engine, folder) else "already imported")
            except Exception as error:
                failed = True
                print(f"{folder.name}: {error}")
    for source, status, count, average in report(engine):
        print(f"{source} / {status}: {count} result(s), {average:.1f} ms average")
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
