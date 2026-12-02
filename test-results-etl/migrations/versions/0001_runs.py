"""Initial test run and artifact schema."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB


revision = "0001_runs"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("devices",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("label", sa.String(80), nullable=False, unique=True),
        sa.Column("properties", sa.JSON().with_variant(JSONB(), "postgresql"), nullable=False),
    )
    op.create_table("suite_runs",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("run_key", sa.String(120), nullable=False, unique=True),
        sa.Column("digest", sa.String(64), nullable=False),
        sa.Column("device_id", sa.Integer, sa.ForeignKey("devices.id"), nullable=False),
    )
    op.create_table("executions",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("run_id", sa.Integer, sa.ForeignKey("suite_runs.id"), nullable=False),
        sa.Column("external_key", sa.String(160), nullable=False),
        sa.Column("case_name", sa.String(160), nullable=False),
        sa.Column("source", sa.String(30), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("elapsed_ms", sa.Integer, nullable=False),
        sa.UniqueConstraint("run_id", "source", "external_key"),
    )
    op.create_index("ix_executions_run_id", "executions", ["run_id"])
    op.create_table("steps",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("execution_id", sa.Integer, sa.ForeignKey("executions.id"), nullable=False),
        sa.Column("parent_id", sa.Integer, sa.ForeignKey("steps.id")),
        sa.Column("sequence", sa.Integer, nullable=False),
        sa.Column("label", sa.String(160), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("elapsed_ms", sa.Integer, nullable=False),
    )
    op.create_index("ix_steps_execution_id", "steps", ["execution_id"])
    op.create_table("attachments",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("execution_id", sa.Integer, sa.ForeignKey("executions.id"), nullable=False),
        sa.Column("step_id", sa.Integer, sa.ForeignKey("steps.id")),
        sa.Column("name", sa.String(160), nullable=False),
        sa.Column("contents", sa.LargeBinary, nullable=False),
    )
    op.create_table("run_logs",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("run_id", sa.Integer, sa.ForeignKey("suite_runs.id"), nullable=False),
        sa.Column("execution_id", sa.Integer, sa.ForeignKey("executions.id")),
        sa.Column("name", sa.String(160), nullable=False),
        sa.Column("contents", sa.Text, nullable=False),
    )
    op.create_table("metrics",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("execution_id", sa.Integer, sa.ForeignKey("executions.id"), nullable=False),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("unit", sa.String(40), nullable=False),
        sa.Column("value", sa.Float, nullable=False),
    )


def downgrade():
    for table in ("metrics", "run_logs", "attachments", "steps", "executions", "suite_runs", "devices"):
        op.drop_table(table)
