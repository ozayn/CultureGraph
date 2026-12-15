"""Keep original tour notes separate from personal and AI research notes."""
from alembic import op
import sqlalchemy as sa

revision = "021"
down_revision = "020"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("visits", sa.Column("tour_notes", sa.Text(), nullable=True))
    op.add_column("artworks", sa.Column("tour_notes", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("artworks", "tour_notes")
    op.drop_column("visits", "tour_notes")
