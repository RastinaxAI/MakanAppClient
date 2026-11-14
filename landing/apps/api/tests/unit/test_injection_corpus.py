from html.parser import HTMLParser

import pytest

from app.services.html_safety import clean_html, safe_link


class ActiveContent(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.unsafe = []

    def handle_starttag(self, tag, attrs):
        if tag in {"script", "iframe", "object", "embed", "svg", "math", "style", "meta"}:
            self.unsafe.append(tag)
        for name, value in attrs:
            if name.startswith("on") or name in {"srcdoc", "style"}:
                self.unsafe.append(name)
            if name in {"href", "src"} and value:
                if value.lower().lstrip().startswith(("javascript:", "data:", "vbscript:", "//")):
                    self.unsafe.append(value)


@pytest.mark.parametrize(
    "payload",
    [
        "<script>alert('fixture')</script>",
        '<img src="x" onerror="alert(1)">',
        '<a href="javascript:alert(1)">link</a>',
        '<a href="java&#x73;cript:alert(1)">link</a>',
        '<a href="java&#10;script:alert(1)">link</a>',
        '<a href="data:text/html,<script>alert(1)</script>">link</a>',
        '<svg><g onload="alert(1)"></g></svg>',
        "<math><mtext><img src=x onerror=alert(1)></mtext></math>",
        '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
        '<object data="https://untrusted.invalid"></object>',
        '<meta http-equiv="refresh" content="0;url=javascript:alert(1)">',
        '<p style="background:url(https://untrusted.invalid)">text</p>',
        '<a href="https://example.invalid" onclick="alert(1)">link</a>',
        '<img src="//untrusted.invalid/image.png">',
        '<style>@import "https://untrusted.invalid";</style>',
    ],
)
def test_attack_html_corpus_loses_active_content(payload):
    parser = ActiveContent()
    parser.feed(clean_html(payload))
    assert not parser.unsafe


@pytest.mark.parametrize(
    "payload",
    [
        "javascript:alert(1)",
        "JaVaScRiPt:alert(1)",
        "data:text/html,fixture",
        "vbscript:fixture",
        "//untrusted.invalid",
        "/\\untrusted.invalid",
        "/%5cuntrusted.invalid",
        "%2f%2funtrusted.invalid",
        "https://user:password@example.invalid",
        "/safe%0d%0aLocation:https://untrusted.invalid",
    ],
)
def test_encoded_and_active_url_corpus_is_rejected(payload):
    with pytest.raises(ValueError):
        safe_link(payload)
