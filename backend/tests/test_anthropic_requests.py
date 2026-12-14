"""Check provider calls against installed SDK signatures without network or a database."""

import io
import inspect
import json
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from anthropic import AsyncAnthropic
from PIL import Image

from app.services.audio_interpretation import ClaudeInterpretationProvider
from app.services.claude_research import ClaudeResearchProvider
from app.services.label_ocr import ClaudeLabelOcrProvider
from app.services.research import ResearchProviderError


class AnthropicRequestTests(unittest.IsolatedAsyncioTestCase):
    def make_client(self, response_text, *, stop_reason="end_turn"):
        client = AsyncAnthropic(api_key="test-key")
        signature = inspect.signature(client.messages.create)
        self.request = AsyncMock(
            return_value=SimpleNamespace(
                content=[SimpleNamespace(type="text", text=response_text)],
                stop_reason=stop_reason,
            ),
        )

        async def create(**kwargs):
            signature.bind(**kwargs)
            return await self.request(**kwargs)

        client.messages.create = create
        return client

    async def test_research_request_works_with_installed_sdk(self):
        payload = {
            "historical_context": "A seated figure.",
            "confidence": 0.5,
            "visible_elements": ["figure"],
            "suggested_annotations": [],
        }
        async with self.make_client(json.dumps(payload)) as client:
            with patch("app.services.claude_research.AsyncAnthropic", return_value=client):
                provider = ClaudeResearchProvider("test-key")
            draft = await provider.generate_research({"title": "Portrait"})
        self.assertEqual(draft.historical_context, "A seated figure.")
        self.request.assert_awaited_once()

    async def test_truncated_research_is_reported_before_json_parsing(self):
        async with self.make_client('{"historical_context": "cut off', stop_reason="max_tokens") as client:
            with patch("app.services.claude_research.AsyncAnthropic", return_value=client):
                provider = ClaudeResearchProvider("test-key")
            with self.assertRaisesRegex(ResearchProviderError, "response limit"):
                await provider.generate_research({"title": "Portrait"})
        self.request.assert_awaited_once()

    async def test_label_request_transcribes_an_image_with_installed_sdk(self):
        image_data = io.BytesIO()
        Image.new("RGB", (2, 2), "white").save(image_data, format="PNG")
        async with self.make_client("Portrait\nArtist") as client:
            with patch("app.services.label_ocr.AsyncAnthropic", return_value=client):
                provider = ClaudeLabelOcrProvider("test-key")
            result = await provider.extract_text(
                image_data.getvalue(), filename="label.png", content_type="image/png"
            )
        self.assertEqual(result, "Portrait\nArtist")
        self.request.assert_awaited_once()
        content = self.request.call_args.kwargs["messages"][0]["content"]
        self.assertEqual(content[0]["type"], "image")

    async def test_audio_interpretation_works_with_installed_sdk(self):
        async with self.make_client(json.dumps({"cleaned_note": "I noticed the blue dress."})) as client:
            with patch("app.services.audio_interpretation.AsyncAnthropic", return_value=client):
                provider = ClaudeInterpretationProvider("test-key")
            draft = await provider.interpret(transcript="A blue dress", context={})
        self.assertEqual(draft.cleaned_note, "I noticed the blue dress.")
        self.request.assert_awaited_once()
