import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import Session

from ingest import import_run, report
from make_fixtures import make_fixtures
from models import Attachment, Base, Execution, Metric, RunLog, Step, SuiteRun


class IngestTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.engine = create_engine("sqlite://")
        self.addCleanup(self.engine.dispose)
        Base.metadata.create_all(self.engine)
        make_fixtures(self.root)

    def test_imports_multiple_runs_and_preserves_steps_attachments_and_metrics(self):
        first = self.root / "studio-run-01"
        self.assertTrue(import_run(self.engine, first))
        self.assertFalse(import_run(self.engine, first))
        self.assertTrue(import_run(self.engine, self.root / "studio-run-02"))
        with Session(self.engine) as session:
            self.assertEqual(session.scalar(select(func.count()).select_from(SuiteRun)), 2)
            self.assertEqual(session.scalar(select(func.count()).select_from(Execution)), 8)
            self.assertEqual(session.scalar(select(func.count()).select_from(Attachment)), 4)
            self.assertEqual(session.scalar(select(func.count()).select_from(RunLog)), 4)
            retries = session.scalars(select(Step).where(Step.label == "Attempt 1")).all()
            self.assertTrue(all(step.parent_id and step.status == "failed" for step in retries))
            self.assertEqual(session.scalar(select(func.count()).select_from(Metric)), 4)
        self.assertEqual(report(self.engine)[0][:3], ("allure", "passed", 2))

    def test_failed_import_rolls_back_partial_rows(self):
        bundle = self.root / "studio-run-01" / "bundle.zip"
        with ZipFile(bundle) as archive:
            data = {name: archive.read(name) for name in archive.namelist() if name != "allure/run-note.txt"}
        with ZipFile(bundle, "w") as archive:
            for name, contents in data.items():
                archive.writestr(name, contents)
        with self.assertRaises(KeyError):
            import_run(self.engine, bundle.parent)
        with Session(self.engine) as session:
            self.assertEqual(session.scalar(select(func.count()).select_from(SuiteRun)), 0)
