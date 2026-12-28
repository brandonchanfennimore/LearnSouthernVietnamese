---
id: u1-l2
unit: 1
order: 2
title: Southern tones
drill: tones
names: []
hello: "Today is all ear training. I play a word, you tell me what the voice did. It feels hard for a few minutes, and then it clicks."
bye: "Five tones, and you can hear them. Mix them up tomorrow and it still counts as progress."
---
## Teach
### The tone is part of the word
Change the tone and you change the word. Play these four and listen to what moves.

- [tone] **ba** level: dad
- [tone] **bà** falling: grandmother
- [tone] **má** rising: mom
- [tone] **mà** falling: but
### Three easy ones
Start with these. Hum the line first, then say the word.

- [tone] **ba** no mark: stay level, a little high
- [tone] **má** go up
- [tone] **bà** fall a little and stay low. Do not start too high
### Six marks, five tones
The hook in **hỏi** and the wave in **Mỹ** are the same tone in the South. Dip down, then rise.

- [tone] **hỏi** to ask
- [tone] **Mỹ** America

So I'll never ask you to hear the difference. You do have to spell it.
### The heavy one
The dot under **mẹ** means go very low, with a small bounce at the end. It is not a hard stop.

- [tone] **mẹ** very low
- [tone] **hỏi** also dips, but climbs back up high
### Already, or not yet
Two little words you'll use at every meal.

**Rồi** at the end means it is done. **Chưa** at the end asks if it is done yet.

- **Mẹ ăn cơm chưa?** Have you eaten yet?
- **Mẹ ăn rồi.** I have eaten.

## Words
| id | vietnamese | english | say | to | accept | sources | checked |
|---|---|---|---|---|---|---|---|
| u1-ma-but | mà | but | mah, falling | anyone | | svff-tones-basics | no |
| u1-ba-grandma | bà | grandmother | bah, falling | anyone | | svff-greetings; svff-tones-basics | no |
| u1-me | mẹ | mother | meh, very low | anyone | | svff-six-tones; svff-alphabet | no |
| u1-ca | cá | fish | kah, rising | anyone | | svff-alphabet; svff-six-tones | no |
| u1-roi | rồi | already | roy, falling | anyone | | svff-tones-basics; svff-family | no |
| u1-chua | chưa | yet, not yet | choo-uh, level | anyone | | svff-six-tones | no |
| u1-hoi | hỏi | to ask | hoy, dips then rises | anyone | | ll-alphabet-tones | no |
| u1-my | Mỹ | America | mee, dips then rises | anyone | | svff-six-tones; ll-introduction | no |
| u1-khoe | khỏe | healthy, well | kweh, dips then rises | anyone | | svff-e-eh-2 | yes |

## Sentences
| id | vietnamese | english | say | to | accept | sources | checked | decoys |
|---|---|---|---|---|---|---|---|---|
| u1-s-me-an-chua | Mẹ ăn cơm chưa? | Have you eaten yet, Mother? | | parents | | svff-six-tones | yes | rồi; mà |
| u1-s-me-an-roi | Dạ, mẹ ăn rồi. | Yes, Mother has eaten. | | parents | | svff-family; ll-greetings-explained | yes | chưa; hỏi |
| u1-s-ba-di-my | Ba má đi Mỹ rồi. | Mom and Dad have gone to America. | | anyone | | svff-family; ll-introduction | yes | chưa; ở |
| u1-s-ba-o-my | Bà ở Mỹ. | Grandmother is in America. | | anyone | | svff-family; ll-introduction | yes | đi; ba |
| u1-s-ba-an-ca | Bà ăn cá chưa? | Has Grandmother eaten the fish yet? | | anyone | | svff-six-tones; svff-alphabet | yes | rồi; ba |
| u1-s-me-hoi-ba | Mẹ hỏi bà. | Mother asks Grandmother. | | anyone | | ll-alphabet-tones; svff-six-tones | yes | mà; ở |

## Questions
```yaml
- type: whos-here
  id: u1-q-l2-yet
  scene: Dinner is on the table. Ask her mother if she has eaten yet.
  options:
    - { vi: Mẹ ăn cơm rồi., why: "Rồi says it is already done. It does not ask." }
    - { vi: Bà ăn cơm chưa?, why: "Bà is Grandmother. You are talking to her mother." }
    - { vi: Mẹ ăn cơm chưa?, why: "Chưa at the end asks if it has happened yet." }
  answer: 2
- type: whos-here
  id: u1-q-l2-done
  scene: Somebody asks if Mom has eaten. She has.
  options:
    - { vi: Má ăn rồi., why: "Rồi at the end means it is done." }
    - { vi: Mà ăn rồi., why: "Mà with a falling tone means but." }
    - { vi: Má ăn chưa?, why: "That asks the question again." }
  answer: 0
- type: real-talk
  id: u1-q-l2-rt-grandmother
  audio: u1-rt-grandmother
  ask: What does the speaker say about Grandmother?
  options: [She has not eaten yet, She is in America, She has gone home already]
  answer: 2
  why: "You heard bà về nhà rồi. Về nhà is to go home, and rồi means it is done."
```

## You may also hear
| vietnamese | note |
|---|---|
| ba mẹ | Parents. Saigon speakers mix it with ba má |
