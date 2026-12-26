---
id: u1-l3
unit: 1
order: 3
title: Sample dinner
names: []
---
## Teach
### Sample card
Placeholder text for the second sample lesson.

## Words
| id | vietnamese | english | say | to | accept | sources | checked |
|---|---|---|---|---|---|---|---|
| u1-me | mẹ | mother | meh, low and short | anyone | | sample-source | no |
| u1-em | em | you (to your wife) | em | em | | sample-source | no |
| u1-con | con | I (to her parents) | kawn | parents | | sample-source | no |
| u1-khong | không | no, not | kohm | anyone | hông | sample-source | no |
| u1-doi | đói | hungry | doy, rising | anyone | | sample-source | no |
| u1-roi | rồi | already | roy, falling | anyone | | sample-source | no |

## Sentences
| id | vietnamese | english | say | to | accept | sources | checked | decoys |
|---|---|---|---|---|---|---|---|---|
| u1-s-me-an | Mẹ ăn cơm chưa? | Have you eaten yet? (to her mother) | | parents | | sample-source | no | em; con |
| u1-s-em-doi | Em đói không? | Are you hungry? (to your wife) | | em | Em đói hông? | sample-source | no | con; rồi |
| u1-s-con-roi | Dạ, con ăn rồi. | Yes, I have eaten. (to her parents) | | parents | | sample-source | no | em; chưa |

## Questions
```yaml
- type: real-talk
  id: u1-q-hungry
  audio: u1-s-em-doi
  ask: What does the speaker want to know?
  options: [If you are hungry, If you are tired, If you are home]
  answer: 0
  why: Đói means hungry.
- type: fix-it
  id: u1-q-fix-em
  sentence: Dạ, em ăn rồi.
  wrong: em
  right: con
  why: With her parents you are con, not em.
- type: casual
  id: u1-q-casual
  from: Em đói không?
  answer: Em đói hông?
  accept: []
  why: Không often becomes hông between the two of you.
- type: whos-here
  id: u1-q-who
  scene: Her mother walks in at dinner time. Ask if she has eaten.
  options:
    - { vi: Em ăn cơm chưa?, why: Em is for your wife. }
    - { vi: Mẹ ăn cơm chưa?, why: Mẹ means you when you talk to her. }
    - { vi: Con ăn cơm chưa?, why: Con means you yourself here. }
  answer: 1
- type: dinner-table
  id: u1-q-dinner
  start: ask
  turns:
    ask:
      who: mẹ
      line: Con ăn cơm chưa?
      en: Have you eaten yet?
      replies:
        - { vi: "Dạ, con ăn rồi.", ok: true, reaction: Mẹ smiles., next: more }
        - { vi: Ăn rồi., ok: false, reaction: Mẹ raises an eyebrow. You forgot dạ., next: more }
    more:
      who: cha
      line: Con đói không?
      en: Are you hungry?
      replies:
        - { vi: "Dạ, con đói.", ok: true, reaction: Cha hands you a bowl., next: null }
        - { vi: "Dạ, em đói.", ok: false, reaction: "Cha laughs. With him you are con.", next: null }
```

## You may also hear
| vietnamese | note |
|---|---|
| hông | How không often sounds in casual speech |
