from sqlalchemy import ForeignKey, JSON, LargeBinary, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Device(Base):
    __tablename__ = "devices"

    id: Mapped[int] = mapped_column(primary_key=True)
    label: Mapped[str] = mapped_column(String(80), unique=True)
    properties: Mapped[dict] = mapped_column(JSON().with_variant(JSONB(), "postgresql"))


class SuiteRun(Base):
    __tablename__ = "suite_runs"

    id: Mapped[int] = mapped_column(primary_key=True)
    run_key: Mapped[str] = mapped_column(String(120), unique=True)
    digest: Mapped[str] = mapped_column(String(64))
    device_id: Mapped[int] = mapped_column(ForeignKey("devices.id"))


class Execution(Base):
    __tablename__ = "executions"
    __table_args__ = (UniqueConstraint("run_id", "source", "external_key"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    run_id: Mapped[int] = mapped_column(ForeignKey("suite_runs.id"), index=True)
    external_key: Mapped[str] = mapped_column(String(160))
    case_name: Mapped[str] = mapped_column(String(160))
    source: Mapped[str] = mapped_column(String(30))
    status: Mapped[str] = mapped_column(String(20))
    elapsed_ms: Mapped[int]


class Step(Base):
    __tablename__ = "steps"

    id: Mapped[int] = mapped_column(primary_key=True)
    execution_id: Mapped[int] = mapped_column(ForeignKey("executions.id"), index=True)
    parent_id: Mapped[int | None] = mapped_column(ForeignKey("steps.id"))
    sequence: Mapped[int]
    label: Mapped[str] = mapped_column(String(160))
    status: Mapped[str] = mapped_column(String(20))
    elapsed_ms: Mapped[int]


class Attachment(Base):
    __tablename__ = "attachments"

    id: Mapped[int] = mapped_column(primary_key=True)
    execution_id: Mapped[int] = mapped_column(ForeignKey("executions.id"))
    step_id: Mapped[int | None] = mapped_column(ForeignKey("steps.id"))
    name: Mapped[str] = mapped_column(String(160))
    contents: Mapped[bytes] = mapped_column(LargeBinary)


class RunLog(Base):
    __tablename__ = "run_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    run_id: Mapped[int] = mapped_column(ForeignKey("suite_runs.id"))
    execution_id: Mapped[int | None] = mapped_column(ForeignKey("executions.id"))
    name: Mapped[str] = mapped_column(String(160))
    contents: Mapped[str] = mapped_column(Text)


class Metric(Base):
    __tablename__ = "metrics"

    id: Mapped[int] = mapped_column(primary_key=True)
    execution_id: Mapped[int] = mapped_column(ForeignKey("executions.id"))
    name: Mapped[str] = mapped_column(String(120))
    unit: Mapped[str] = mapped_column(String(40))
    value: Mapped[float]
