---
title: VieNeu-TTS v3 Turbo voice trial
link: https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo
speaker: Computer voices
region: Presets the makers label Southern
southern: no
approved: no
---
Version 3.8.7, Apache-2.0, runs offline. The owner listened and prefers **Kim Thanh**, and chose to use it now for the 36 lines with no real recording. The owner's wife, a native Southern speaker, listened on 2026-12-26: all 36 lines are fine, but they sound robotic. They are marked as checked. A new take needs a new check.

Rebuild the listening page with `downloads/voice-trial/venv/bin/python scripts/voice-trial.py`. It needs the approved download.

The package writes sounds the Northern way (*dạ* with a "z"), so the accent comes only from the voice itself. That is why each voice was measured against [the Saigon checklist](../reference/voice-features.md), five tries a word, with the Northern voice Mai Anh beside them as a control.

| voice | hỏi and ngã alike | d is "y" | ăn like ăng | mẹ | result |
|---|---|---|---|---|---|
| Thái Sơn (man) | yes | yes | yes | low, bounces | listen first |
| Mỹ Duyên (woman) | yes | yes | yes | low, bounces | listen first |
| Kim Thanh (woman) | yes, a little apart | yes | yes | low, bounces | listen; *ây* and *ay* differ |
| Thục Đoan (woman) | yes | yes | yes | low, no bounce | doubtful |
| Minh Triết (man) | yes, small rise | yes | unclear | low, no bounce | doubtful |
| Adam (man) | alike, but no dip | yes | yes | low, no bounce | doubtful |
| Thùy Dung (woman) | yes | yes | no | low, no bounce | rejected |
| Đức Trí (man) | no | no, a hiss | no | not low | rejected, sounds Northern |

*Màu* and *mào* still differ in most of the voices. Not measured: the ends of *bánh* and *bún*, and *qu*. Those need ears.

On 2026-12-28 Kim Thanh said 15 more lines, for lessons 3 and 7 (`--new`). **Nobody has checked these by ear yet.** They are in `downloads/voice-trial/check-new.html`. The single words were picked by pitch: *lại* and *chậm* stay low with a small bounce, *hiểu* dips and rises, *giúp* rises.

## Kim Thanh, closer up

Five tries of all 48 unit 1 words, beside the YouTube clips:

- *Hỏi/ngã*, falling and rising words keep the right shape, apart from an odd bad take.
- Flat words said alone often sag 3 to 8 semitones and could pass for the falling tone. Keep the YouTube clips for single words.
- *Được* falls without the bounce heard in the clips.
- *Khỏe*, *vợ* and *thương* have no clip, so their best takes were picked by pitch. *Thương* still drops a little at the end.

`scripts/voice-trial.py --check` saves those 36 lines in `public/audio/voice` and makes `downloads/voice-trial/check.html`, where a native speaker marks each one right or wrong. To replace a wrong one, give its id another number in `PICK` and run it again. A YouTube clip or a family recording with the same id always wins over the computer voice.
