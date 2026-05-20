"""create projects table

Revision ID: 0003_create_projects
Revises: 0002_add_user_fullname
Create Date: 2026-05-19 00:30:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = "0003_create_projects"
down_revision = "0002_add_user_fullname"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "projects",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("owner_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("color", sa.String(length=32), nullable=False, server_default="#1f6feb"),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.text("now()")),
    )
    op.create_index("ix_projects_id", "projects", ["id"])
    op.create_index("ix_projects_owner_id", "projects", ["owner_id"])
    op.create_unique_constraint("uq_projects_owner_name", "projects", ["owner_id", "name"])


def downgrade() -> None:
    op.drop_constraint("uq_projects_owner_name", "projects", type_="unique")
    op.drop_index("ix_projects_owner_id", table_name="projects")
    op.drop_index("ix_projects_id", table_name="projects")
    op.drop_table("projects")