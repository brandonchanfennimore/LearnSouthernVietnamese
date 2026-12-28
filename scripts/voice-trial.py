"""Makes the same words in every Southern VieNeu-TTS voice, for judging whether one can be used in lessons.

Run from the project folder, offline, after the approved download:
  downloads/voice-trial/venv/bin/python scripts/voice-trial.py          (samples and page, about 2 minutes)
  downloads/voice-trial/venv/bin/python scripts/voice-trial.py --page   (page only)
  downloads/voice-trial/venv/bin/python scripts/voice-trial.py --check  (the lines with no real recording: game sounds, and a page to mark them)
  downloads/voice-trial/venv/bin/python scripts/voice-trial.py --new    (the same, only for lines with no sound yet, so checked takes stay as they are)
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

OUT = Path("downloads/voice-trial")
os.environ |= {"HF_HOME": str((OUT / "hf").resolve()), "HF_HUB_OFFLINE": "1", "HF_HUB_DISABLE_TELEMETRY": "1"}

SOUTHERN = ["Thục Đoan", "Mỹ Duyên", "Kim Thanh", "Thùy Dung", "Adam", "Thái Sơn", "Minh Triết", "Đức Trí"]
CONTROL = "Mai Anh"  # Northern. Shows what failing looks like. Never used in the game.
UNIT = [
    "Dạ.", "Ăn.", "Mẹ.", "Bánh mì.", "Hỏi.", "Mỹ.", "Khỏe.", "Vợ.", "Thương.", "Rồi.", "Chồng.", "Không.", "Uống.", "Được.",
    "Ba má ăn cơm.", "Mẹ ăn cơm chưa?", "Dạ, con chào mẹ.", "Em uống nước không?", "Dạ, cha khỏe không?", "Anh thương em.",
]
# Said several times, because the model never says a word the same way twice.
PROBES = ["Tả.", "Tã.", "Dạ.", "Ăn.", "Ăng.", "Mẹ.", "Màu.", "Mào.", "Đấy.", "Đáy.", "Quá.", "Bún bò."]
TAKES = 5


def name(voice: str, text: str, take: int) -> str:
    return f"{SOUTHERN.index(voice) if voice in SOUTHERN else 'n'}-{(UNIT + PROBES).index(text):02d}-{take}.wav"


def speak(voice: str) -> None:
    import numpy as np
    from vieneu import Vieneu
    tts = Vieneu(threads=2)
    (OUT / "wav").mkdir(exist_ok=True)
    for text in dict.fromkeys(UNIT + PROBES):
        for take in range(TAKES if text in PROBES else 1):
            np.random.seed(take)
            tts.save(tts.infer(text, voice=voice), str(OUT / "wav" / name(voice, text, take)))


FEATURES = [
    ("Hỏi and ngã are one tone", "Both dip, then rise. In the North, tả stays down and tã jumps up.", ["Tả.", "Tã."], [("tả", "svff-six-tones", 524.41, 525.22), ("tã", "svff-six-tones", 526.65, 527.48)], None),
    ("D sounds like y", "\u201cYah\u201d. In the North it is \u201czah\u201d.", ["Dạ."], [("dạ", "u1-da")], None),
    ("Final n sounds like ng", "Ăn and ăng should sound the same.", ["Ăn.", "Ăng."], [("ăn", "u1-an")], None),
    ("The heavy tone is low, with no hard stop", "Very low, then a small bounce at the end.", ["Mẹ."], [("mẹ", "u1-me")], None),
    ("Final nh sounds like n", "Bánh ends in a short, clean n.", ["Bánh mì."], [("bánh mì", "u1-banh-mi")], None),
    ("Un closes the lips", "The lips are shut at the end of bún.", ["Bún bò."], [], "https://www.youtube.com/watch?v=9LCIJUng45c&t=78s"),
    ("Au sounds like ao", "Màu and mào should end the same way.", ["Màu.", "Mào."], [], "https://www.youtube.com/watch?v=fLj4-oufzws&t=57s"),
    ("Ây sounds like ay", "Đấy and đáy should sound the same.", ["Đấy.", "Đáy."], [], "https://www.youtube.com/watch?v=QrzGsR-jfww&t=108s"),
    ("Qu sounds like w", "\u201cWah\u201d, not \u201ckwah\u201d.", ["Quá."], [], "https://www.youtube.com/watch?v=yQavx9_UCIw&t=337s"),
]
TAKE = 2
STYLE = """
:root{color-scheme:dark;--line:rgb(148 163 184/.22)}
*{box-sizing:border-box}body{margin:0;background:#050816;color:#f1f5f9;font:16px/1.5 'Be Vietnam Pro',system-ui,sans-serif}
main{max-width:1000px;margin:auto;padding:40px 20px 80px}h1{font-size:30px;line-height:1.2;margin:0 0 8px}h2{font-size:21px;line-height:1.25;margin:52px 0 4px}
p{margin:0 0 14px;max-width:65ch;color:#b6c2d6}a{color:#facc15;text-underline-offset:3px}
.row{display:grid;grid-template-columns:150px 1fr;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
.row>span{font-weight:600}.row small{display:block;font-weight:400;color:#94a3b8}.set{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button{font:inherit;color:inherit;background:#1e293b;border:1px solid var(--line);border-radius:4px;min-height:44px;padding:6px 16px;cursor:pointer}
button:focus-visible{outline:3px solid #f1f5f9;outline-offset:2px}button.on{background:#facc15;color:#1c1917}
@media(hover:hover){button:not(.on):hover{background:#334155}}.real button:not(.on){border-color:#facc15}
svg{display:block}@media(max-width:560px){.row{grid-template-columns:1fr;gap:4px}}
"""
SCRIPT = """
let now,last;document.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;now?.pause();last?.classList.remove('on');
now=new Audio(b.dataset.s);last=b;b.classList.add('on');now.onended=()=>b.classList.remove('on');now.play().catch(()=>b.classList.remove('on'))})
"""


def level(path, to, start=None, end=None) -> None:
    """Saves the file in mono, as loud as the YouTube clips."""
    import subprocess
    span = ["-ss", str(start), "-t", str(end - start)] if start is not None else []
    mono = "aformat=sample_fmts=fltp:channel_layouts=mono"
    probe = subprocess.run(["ffmpeg", "-hide_banner", *span, "-i", str(path), "-af", f"{mono},volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    mean, top = (float(probe.split(f"{k}_volume: ")[1].split(" dB")[0]) for k in ("mean", "max"))
    subprocess.run(["ffmpeg", "-v", "error", "-y", *span, "-i", str(path), "-af", f"{mono},volume={min(-20 - mean, -1 - top):.1f}dB", "-b:a", "64k", str(to)], check=True)


def sound(path, start=None, end=None) -> str:
    """The file as a small data address, so a page needs no other files."""
    import base64
    from tempfile import TemporaryDirectory
    with TemporaryDirectory() as folder:
        level(path, f"{folder}/a.mp3", start, end)
        return "data:audio/mpeg;base64," + base64.b64encode(Path(f"{folder}/a.mp3").read_bytes()).decode()


def curve(paths) -> str:
    """Average pitch of several takes, drawn from the first point: up is higher."""
    import subprocess
    import librosa
    import numpy as np
    lines, sr = [], 16000
    for path in paths:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, dtype=np.float32)
        loud = librosa.feature.rms(y=x, frame_length=400, hop_length=80)[0]
        on = np.where(loud > loud.max() * 0.04)[0]  # silence would get a made-up pitch
        x = x[on[0] * 80:on[-1] * 80 + 160]
        f = librosa.pyin(x, fmin=65, fmax=420, sr=sr, frame_length=1024, hop_length=160)[0]
        f = 12 * np.log2(f[~np.isnan(f)])
        if len(f) > 8:
            lines.append(np.interp(np.linspace(0, 1, 12), np.linspace(0, 1, len(f)), f))
    if not lines:
        return ""
    y = np.mean(lines, 0)
    y = np.clip(y - y[0], -9, 9)
    points = " ".join(f"{4 + i * 7:.0f},{24 - v * 2.2:.1f}" for i, v in enumerate(y))
    return f'<svg width="86" height="48" role="img" aria-label="Pitch from {y[0]:+.0f} to {y.min():+.0f} to {y[-1]:+.0f} semitones"><path d="M4 24H81" stroke="#334155"/><polyline points="{points}" fill="none" stroke="#5eead4" stroke-width="3"/></svg>'


def button(label: str, data: str) -> str:
    return f'<button type="button" lang="vi" data-s="{data}">{label.rstrip(".").lower() if len(label) < 12 else label}</button>'


def page() -> None:
    from concurrent.futures import ThreadPoolExecutor
    files = json.loads((OUT / "samples.json").read_text())
    course = {i["vi"].rstrip(".?").lower(): i["id"] for l in json.loads(Path("src/generated/course.json").read_text())["lessons"] for i in l["items"]}
    clip = lambda i: Path("public/audio/clips") / f"{i}.m4a"
    pick = lambda v, t: OUT / "wav" / files[v][t][min(TAKE, len(files[v][t]) - 1)]
    voices, texts = [*SOUTHERN, CONTROL], list(dict.fromkeys(UNIT + PROBES))
    with ThreadPoolExecutor(6) as pool:
        jobs = {(v, t): pool.submit(sound, pick(v, t)) for v in voices for t in texts}
        made = {k: j.result() for k, j in jobs.items()}
    tones = {(v, t): curve([OUT / "wav" / f for f in files[v][t]]) for v in voices for t in ("Tả.", "Tã.")}
    row = lambda who, inner, real=False: f'<div class="row{" real" if real else ""}"><span>{who}</span><div class="set">{inner}</div></div>'
    label = lambda v: v if v != CONTROL else f"{v}<small>Northern, to compare</small>"
    html = []
    for title, hint, words, real, link in FEATURES:
        html.append(f"<h2>{title}</h2><p>{hint}</p>")
        heard = ""
        for word, source, *span in real:
            path = Path("downloads") / f"{source}.audio" if span else clip(source)
            heard += button(word, sound(path, *span))
        html.append(row("YouTube teacher", heard or f'<a href="{link}">Hear it on YouTube</a>', True))
        html += [row(label(v), "".join(button(t, made[v, t]) + tones.get((v, t), "") for t in words)) for v in voices]
    for t in UNIT:
        known = course.get(t.rstrip(".?").lower())
        html.append(f'<h2 lang="vi">{t.rstrip(".") if len(t) < 12 else t}</h2>')
        if known and clip(known).exists():
            html.append(row("YouTube teacher", button(t, sound(clip(known))), True))
        html += [row(v, button(t, made[v, t])) for v in SOUTHERN]
    split = 1 + len(FEATURES) * (2 + len(voices))
    html.insert(split - 1, "<h1 style='margin-top:80px'>Unit 1 words and sentences</h1>")
    (OUT / "index.html").write_text(f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Voice trial</title><style>{STYLE}</style>'
        f'<main><h1>Voice trial</h1><p>Play the YouTube teacher first, then each computer voice. A voice should match the teacher on at least the first five. The small lines show pitch, averaged over five tries.</p>{"".join(html)}</main><script>{SCRIPT}</script></html>')


CHOSEN = "Kim Thanh"
GAME = Path("public/audio/voice")
# Said alone, short words need the right take: flat ones tend to sag. These were picked by pitch.
PICK = {"u1-khoe": 1, "u1-vo": 19, "u1-thuong": 7, "u1-lai": 3, "u1-cham": 3}
CHECK_SCRIPT = """
const key='voice-check',marks=JSON.parse(localStorage.getItem(key)||'{}'),rows=[...document.querySelectorAll('[data-line]')],out=document.querySelector('textarea');
function show(){rows.forEach(r=>r.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',marks[r.dataset.line]===b.dataset.m)));
const of=m=>rows.filter(r=>marks[r.dataset.line]===m).map(r=>r.dataset.line+' '+r.dataset.vi),left=rows.length-Object.keys(marks).length;
out.value='Voice check: '+of('right').length+' right, '+of('wrong').length+' wrong, '+left+' not marked\\nWrong:\\n'+(of('wrong').join('\\n')||'none')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const id=b.closest('[data-line]').dataset.line;
if(marks[id]===b.dataset.m)delete marks[id];else marks[id]=b.dataset.m;localStorage.setItem(key,JSON.stringify(marks));show()});show()
"""


def check(new: bool = False) -> None:
    """The lines with no real recording: one page for a native speaker to mark, and the same takes as game sounds."""
    import numpy as np
    from vieneu import Vieneu
    (OUT / "chosen").mkdir(exist_ok=True)
    GAME.mkdir(parents=True, exist_ok=True)
    lessons = json.loads(Path("src/generated/course.json").read_text())["lessons"]
    items = [i for lesson in lessons for i in lesson["items"] if not i["audio"] or (not new and i["audio"].startswith("voice/"))]
    tts, html = Vieneu(), []
    for i in items:
        wav, text = OUT / "chosen" / f"{i['id']}.wav", i["vi"][0].upper() + i["vi"][1:]
        np.random.seed(PICK.get(i["id"], 0))
        tts.save(tts.infer(text if text[-1] in ".?" else text + ".", voice=CHOSEN), str(wav))
        level(wav, GAME / f"{i['id']}.m4a")
        html.append(f'<div class="line" data-line="{i["id"]}" data-vi="{i["vi"]}"><div><b lang="vi">{i["vi"]}</b><small>{i["en"]}</small></div>'
                    f'<div class="set"><button type="button" data-s="{sound(wav)}">Play</button><button type="button" data-m="right">Right</button><button type="button" data-m="wrong">Wrong</button></div></div>')
    style = STYLE + """.line{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.line b{font-size:20px}.line small{display:block;color:#94a3b8}[data-m=right][aria-pressed=true]{background:#4ade80;color:#052e16}[data-m=wrong][aria-pressed=true]{background:#fb7185;color:#4c0519}
textarea{width:100%;min-height:150px;font:inherit;color:inherit;background:#0f172a;border:1px solid var(--line);border-radius:4px;padding:12px}label{display:block;margin:40px 0 8px;font-weight:600}"""
    (OUT / ("check-new.html" if new else "check.html")).write_text(f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Voice check</title><style>{style}</style>'
        f'<main><h1>Does this sound Southern?</h1><p>A computer made these. Press Wrong if a word, a tone or the accent is off, even a little.</p>{"".join(html)}'
        f'<label for="result">Result to copy</label><textarea id="result" readonly></textarea></main><script>{SCRIPT}{CHECK_SCRIPT}</script></html>')
    print(len(items), "lines", file=sys.stderr)


if __name__ == "__main__":
    if "--check" in sys.argv or "--new" in sys.argv:
        sys.exit(check("--new" in sys.argv))
    if "--page" in sys.argv:
        sys.exit(page())
    voices = [*SOUTHERN, CONTROL]
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(speak, voices))
    files = {v: {t: [name(v, t, k) for k in range(TAKES if t in PROBES else 1)] for t in dict.fromkeys(UNIT + PROBES)} for v in voices}
    (OUT / "samples.json").write_text(json.dumps(files, ensure_ascii=False, indent=1))
    page()
    print(sum(len(x) for f in files.values() for x in f.values()), "samples", file=sys.stderr)
