"""Exercise separate note persistence and partial updates in an isolated database."""
from datetime import date

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.database import Base
from app.models import Artwork, Visit
from app.schemas import ArtworkRead, ArtworkUpdate, VisitRead, VisitUpdate
from app.routers.visits import update_visit
from app.routers.artworks import update_artwork


def test_tour_notes_survive_partial_edits_and_can_be_cleared_independently():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        visit = Visit(museum_name="SAAM", city="Washington, DC", visit_date=date(2026, 1, 12), notes="Visit summary", tour_notes="Unprimed canvas\nGrommets")
        db.add(visit)
        db.flush()
        artwork = Artwork(visit_id=visit.id, title="Bridge", personal_notes="Personal reflection", tour_notes="Clemched fist\n200 for 200 meters")
        db.add(artwork)
        db.commit()
        update_visit(visit.id, VisitUpdate(city="DC"), _user={}, db=db)
        update_artwork(artwork.id, ArtworkUpdate(title="Bridge"), _user={}, db=db)
        assert VisitRead.model_validate(visit).tour_notes == "Unprimed canvas\nGrommets"
        assert ArtworkRead.model_validate(artwork).tour_notes == "Clemched fist\n200 for 200 meters"
        update_artwork(artwork.id, ArtworkUpdate(tour_notes=None), _user={}, db=db)
        db.expire_all()
        assert db.get(Artwork, artwork.id).tour_notes is None
        assert db.get(Artwork, artwork.id).personal_notes == "Personal reflection"
        assert db.get(Visit, visit.id).notes == "Visit summary"
    engine.dispose()
