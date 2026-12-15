"""Visibility checks use an isolated in-memory database, never the app database."""

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.database import Base
from app.models import Artwork, Visit
from app.routers.artworks import list_artworks


def test_hidden_photos_leave_lists_but_preserve_visits_and_can_be_restored():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        from datetime import date

        visit = Visit(museum_name="Getty", city="Los Angeles", visit_date=date(2016, 8, 7))
        db.add(visit)
        db.flush()
        artwork = Artwork(title="Painting", visit_id=visit.id)
        photo = Artwork(title="Garden", visit_id=visit.id, is_hidden=True)
        db.add_all([artwork, photo])
        db.commit()
        assert [item.title for item in list_artworks(db=db)] == ["Painting"]
        assert [item.title for item in list_artworks(visit_id=visit.id, db=db)] == ["Painting"]
        assert db.get(Artwork, photo.id) is photo
        assert db.get(Visit, visit.id) is visit
        photo.is_hidden = False
        db.commit()
        assert {item.title for item in list_artworks(db=db)} == {"Painting", "Garden"}
    engine.dispose()
