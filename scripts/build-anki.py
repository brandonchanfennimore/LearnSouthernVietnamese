# /// script
# requires-python = ">=3.10"
# dependencies = ["genanki"]
# ///
"""Builds one Anki deck per lesson from the game's course data."""
import hashlib
import json
import sys
from html import escape
from pathlib import Path

import genanki

# These ids must never change: Anki uses them to recognise cards it already has.
WORD_MODEL_ID, SENTENCE_MODEL_ID = 1607392301, 1607392302
SAID_TO = {"anyone": "", "em": "Said to em", "parents": "Said to her parents"}
CSS = """.card { font: 28px 'Be Vietnam Pro', sans-serif; text-align: center; color: #f1f5f9; background: #0f172a }
.note { font-size: 17px; color: #b6c2d6; margin-top: 14px }"""

FIELDS = [{"name": n} for n in ("Vietnamese", "English", "Sound", "Note")]
ANSWER = "{{FrontSide}}<hr id=answer>"
TO_ENGLISH = {"name": "Vietnamese to English", "qfmt": "{{Vietnamese}}<br>{{Sound}}", "afmt": ANSWER + "{{English}}<div class=note>{{Note}}</div>"}
TO_VIETNAMESE = {"name": "English to Vietnamese", "qfmt": "{{English}}", "afmt": ANSWER + "{{Vietnamese}}<br>{{Sound}}<div class=note>{{Note}}</div>"}
WORD = genanki.Model(WORD_MODEL_ID, "I Don't Speak Vietnamese word", fields=FIELDS, templates=[TO_ENGLISH, TO_VIETNAMESE], css=CSS)
SENTENCE = genanki.Model(SENTENCE_MODEL_ID, "I Don't Speak Vietnamese sentence", fields=FIELDS, templates=[TO_VIETNAMESE], css=CSS)


def deck_id(lesson_id: str) -> int:
    return int(hashlib.sha256(lesson_id.encode()).hexdigest()[:8], 16) % (1 << 30) + (1 << 30)


def build(course: dict, audio: Path, out: Path) -> list[Path]:
    if course["sample"]:
        sys.exit("These are the sample lessons. Anki decks are only built from real ones.")
    files = []
    by_id = {i["id"]: i for lesson in course["lessons"] for i in lesson["items"]}
    for lesson in course["lessons"]:
        deck = genanki.Deck(deck_id(lesson["id"]), f"I Don't Speak Vietnamese::Unit {lesson['unit']}::{lesson['order']} {lesson['title']}")
        media = []
        for item in lesson["items"]:
            sound = ""
            if item["audio"]:
                media.append(str(audio / item["audio"]))
                sound = f"[sound:{Path(item['audio']).name}]"
            notes = [f"Sounds like: {item['say']}" if item["say"] else "", SAID_TO[item["to"]], "" if item["checked"] else "Not checked yet"]
            example = by_id.get(item.get("example"))
            if example:
                notes.append(f"In a sentence: {example['vi']} ({example['en']})")
            deck.add_note(genanki.Note(
                model=WORD if item["kind"] == "word" else SENTENCE,
                fields=[escape(item["vi"]), escape(item["en"]), sound, escape(". ".join(n for n in notes if n))],
                guid=genanki.guid_for(item["id"]),
            ))
        file = out / f"unit-{lesson['unit']}" / f"{lesson['order']}-{lesson['id']}.apkg"
        file.parent.mkdir(parents=True, exist_ok=True)
        genanki.Package(deck, media_files=media).write_to_file(file)
        files.append(file)
    return files


if __name__ == "__main__":
    made = build(json.loads(Path("src/generated/course.json").read_text("utf-8")), Path("public/audio"), Path("anki"))
    print(f"Built {len(made)} Anki decks in anki/")
