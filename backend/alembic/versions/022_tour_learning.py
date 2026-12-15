"""Store learning excerpts alongside original tour notes."""
from alembic import op
import sqlalchemy as sa

revision = "022"
down_revision = "021"
branch_labels = None
depends_on = None


def upgrade() -> None:
    for table in ("visits", "artworks"):
        op.add_column(table, sa.Column("tour_learning", sa.JSON(), nullable=False, server_default=sa.text("'[]'")))


def downgrade() -> None:
    for table in ("artworks", "visits"):
        op.drop_column(table, "tour_learning")
