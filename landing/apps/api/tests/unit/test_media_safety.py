from io import BytesIO

import pytest
from PIL import Image

from app.core.problems import ApiProblem
from app.services.media import decode_image


@pytest.mark.parametrize("image_format", ["TIFF", "BMP", "GIF"])
def test_disallowed_image_formats_never_reach_their_parser(monkeypatch, image_format):
    body = BytesIO()
    Image.new("RGB", (1, 1), "white").save(body, format=image_format)
    Image.init()
    _, accepts = Image.OPEN[image_format]

    def forbidden_parser(*args, **kwargs):
        pytest.fail("A disallowed image codec parsed untrusted upload bytes")

    monkeypatch.setitem(Image.OPEN, image_format, (forbidden_parser, accepts))
    with pytest.raises(ApiProblem) as rejected:
        decode_image(body.getvalue(), "image/png")
    assert rejected.value.status == 415
