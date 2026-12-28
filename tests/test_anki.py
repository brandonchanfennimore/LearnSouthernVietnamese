import importlib.util
import json
import sqlite3
import tempfile
import unittest
import zipfile
from pathlib import Path

spec = importlib.util.spec_from_file_location("build_anki", Path(__file__).parent.parent / "scripts" / "build-anki.py")
anki = importlib.util.module_from_spec(spec)
spec.loader.exec_module(anki)


def item(id, vi, en, kind="word", audio=None, checked=False):
    return {"id": id, "kind": kind, "vi": vi, "en": en, "say": "", "to": "parents", "checked": checked, "audio": audio}


class AnkiTest(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp())
        (self.dir / "audio/clips").mkdir(parents=True)
        (self.dir / "audio/clips/u1-da.m4a").write_bytes(b"sound")
        self.course = {"sample": False, "lessons": [{
            "id": "u1-l4", "unit": 1, "order": 4, "title": "Hello and dạ",
            "items": [item("u1-da", "dạ", "yes <polite>", audio="clips/u1-da.m4a"), item("u1-chao", "chào", "hello"),
                      item("u1-s-chao", "Dạ, con chào mẹ.", "Hello, Mom.", kind="sentence")]}]}

    def build(self):
        files = anki.build(self.course, self.dir / "audio", self.dir / "anki")
        self.assertEqual([f.relative_to(self.dir).as_posix() for f in files], ["anki/u1-l4.apkg", "anki/unit-1.apkg"])
        with zipfile.ZipFile(files[0]) as z:
            z.extract("collection.anki2", self.dir)
            media = z.read("media").decode()
        db = sqlite3.connect(self.dir / "collection.anki2")
        self.addCleanup(db.close)
        return db, media

    def test_cards_per_item(self):
        db, _ = self.build()
        rows = db.execute("select n.flds, count(*) from cards c join notes n on n.id = c.nid group by n.id").fetchall()
        self.assertEqual({f.split("\x1f")[0]: n for f, n in rows}, {"dạ": 2, "chào": 2, "Dạ, con chào mẹ.": 1})

    def test_audio_included_only_where_it_exists(self):
        db, media = self.build()
        self.assertIn("u1-da.m4a", media)
        fields = [f for (f,) in db.execute("select flds from notes")]
        self.assertEqual(sum("[sound:" in f for f in fields), 1)

    def test_fields_are_escaped(self):
        db, _ = self.build()
        self.assertTrue(any("yes &lt;polite&gt;" in f for (f,) in db.execute("select flds from notes")))

    def test_word_shows_its_sentence(self):
        self.course["lessons"][0]["items"][1]["example"] = "u1-s-chao"
        db, _ = self.build()
        notes = {f.split("\x1f")[0]: f.split("\x1f")[3] for (f,) in db.execute("select flds from notes")}
        self.assertIn("In a sentence: Dạ, con chào mẹ. (Hello, Mom.)", notes["chào"])
        self.assertNotIn("In a sentence", notes["dạ"])

    def test_rebuilding_keeps_the_same_notes(self):
        guids = lambda db: {f.split("\x1f")[0]: g for f, g in db.execute("select flds, guid from notes")}
        before = guids(self.build()[0])
        self.course["lessons"][0]["items"][0]["en"] = "yes, politely"
        self.assertEqual(guids(self.build()[0]), before)

    def test_deck_name(self):
        db, _ = self.build()
        names = [d["name"] for d in json.loads(db.execute("select decks from col").fetchone()[0]).values()]
        self.assertIn("LearnSouthernVietnamese::Unit 1::4 Hello and dạ", names)

    def test_sample_lessons_are_refused(self):
        self.course["sample"] = True
        with self.assertRaises(SystemExit):
            anki.build(self.course, self.dir / "audio", self.dir / "anki")


if __name__ == "__main__":
    unittest.main()
