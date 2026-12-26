---
title: VieNeu-TTS v3 Turbo voice trial
link: https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo
speaker: Computer voices
region: Presets the makers label Southern
southern: no
approved: no
---
Version 3.8.7, Apache-2.0, runs offline. **No voice is chosen yet.** The owner still has to listen.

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
