from datetime import date

import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.database import Base
from app.models import Artwork, Visit
from app.routers.artworks import update_artwork
from app.routers.visits import update_visit
from app.schemas import ArtworkRead, ArtworkUpdate, VisitRead, VisitUpdate


def test_learning_roundtrip_partial_update_and_clear_preserve_handwritten_notes():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    card = {"note_excerpt": "Egg tempura", "title": "Egg tempera", "body": "Pigment mixed with egg yolk."}
    with Session(engine) as db:
        visit = Visit(museum_name="NGA", city="DC", visit_date=date(2025, 12, 7), tour_notes="Egg tempura")
        db.add(visit)
        db.flush()
        art = Artwork(title="Painting", visit_id=visit.id, tour_notes="Egg tempura")
        db.add(art)
        db.commit()
        update_visit(visit.id, VisitUpdate(tour_learning=[card]), _user={}, db=db)
        update_artwork(art.id, ArtworkUpdate(tour_learning=[card]), _user={}, db=db)
        update_artwork(art.id, ArtworkUpdate(title="Still life"), _user={}, db=db)
        db.expire_all()
        assert VisitRead.model_validate(visit).tour_learning[0].model_dump() == card
        assert ArtworkRead.model_validate(art).tour_learning[0].model_dump() == card
        update_artwork(art.id, ArtworkUpdate(tour_learning=[]), _user={}, db=db)
        assert art.tour_learning == []
        assert art.tour_notes == "Egg tempura"
        assert visit.tour_notes == "Egg tempura"
    engine.dispose()


def test_learning_cards_require_content_and_limit_batch_size():
    with pytest.raises(ValidationError):
        ArtworkUpdate(tour_learning=[{"title": "", "body": ""}])
    with pytest.raises(ValidationError):
        VisitUpdate(tour_learning=[{"title": "Topic", "body": "Explanation"}] * 13)
