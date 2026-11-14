from uuid import uuid4

import pytest
from sqlalchemy import event
from sqlalchemy.orm import Session

from app.models import Admin, MediaAsset, Page, PageRevision, RevisionMediaRef
from app.schemas.cms import ContentQuery
from app.services.cms import page_list

pytestmark = pytest.mark.integration


def test_content_lists_load_revision_media_in_one_query_without_mixing_visibility(database_factory):
    with database_factory() as (_, _, engine):
        expected = {}
        with Session(engine) as session, session.begin():
            owner = Admin(id=uuid4(), phone="09120000001", role="owner")
            session.add(owner)
            session.flush()
            for index in range(7):
                slug = f"budget-{index}"
                page = Page(id=uuid4(), slug="page:" + slug, page_type="page")
                session.add(page)
                session.flush()
                revision = PageRevision(
                    id=uuid4(),
                    page_id=page.id,
                    revision_no=1,
                    title=slug,
                    created_by=owner.id,
                    seo_json={},
                    content_json={
                        "payload": {
                            "kind": "page",
                            "headline": slug,
                            "summary": "Query budget fixture",
                            "sections": [],
                        },
                        "visibility": True,
                        "sort_order": index,
                    },
                )
                session.add(revision)
                session.flush()
                page.working_revision_id = revision.id
                if index < 6:
                    page.published_revision_id = revision.id
                expected[slug] = []
                if index % 2 == 0:
                    asset = MediaAsset(
                        id=uuid4(),
                        storage_key=uuid4().hex + ".webp",
                        original_filename="fixture.webp",
                        mime_type="image/webp",
                        size_bytes=10,
                        width=24,
                        height=16,
                        checksum_sha256="a" * 64,
                        alt_text=slug,
                        created_by=owner.id,
                    )
                    session.add(asset)
                    session.flush()
                    session.add(RevisionMediaRef(revision_id=revision.id, media_id=asset.id))
                    expected[slug] = [str(asset.id)]

        statements = []

        def count(connection, cursor, statement, parameters, context, executemany):
            statements.append(statement)

        event.listen(engine, "before_cursor_execute", count)
        try:
            for public in (True, False):
                statements.clear()
                with Session(engine) as session:
                    result = page_list(session, ContentQuery(page_size=100), "pages", public)
                    actual = {row.slug: [str(m.id) for m in row.media] for row in result["items"]}
                selected = {
                    key: value for key, value in expected.items() if not public or key != "budget-6"
                }
                assert actual == selected
                assert len(statements) == 3
        finally:
            event.remove(engine, "before_cursor_execute", count)
