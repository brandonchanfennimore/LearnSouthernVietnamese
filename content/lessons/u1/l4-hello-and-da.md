---
id: u1-l4
unit: 1
order: 5
title: Hello and dạ
names: []
hello: "Today you meet the parents. One small word, dạ, does most of the work, so listen for it on every tape."
bye: "Hello, thank you, sorry, and dạ in front of all of it. You're ready to walk in the door."
---
## Teach
### Hello is a small sentence
There's no single word for hello that fits everybody. Say who you are, then **chào**, then who they are.

- **Con chào mẹ.** Hello, to her mother.
- **Con chào cha.** Hello, to her father.

It also works as a goodbye.
### With her parents you are con
**Con** means child. It is your word for "I" with her parents, and their word for you.
### Start with dạ
If you keep one thing from me today, keep this. **Dạ** at the front makes a sentence polite. It also shows that you are listening.

**Không** on its own sounds rude to somebody older. Say **dạ không**.
### Ừ is only for going down
**Ừ** is the relaxed yes. An older person can say it to a younger one. You can say it to your wife. Never say it to her parents.
### Thank you and sorry
Learn each one with its answer, because you'll need both sides.

- **Cảm ơn**, and the answer **không có gì**: it's nothing.
- **Xin lỗi** for a mistake, and the answer **không sao**: it's okay.

One warning: do not use **xin lỗi** to comfort somebody after a death.
### Two sounds: CH and GI
Say these after me. **CH** is like "ch" in "chicken", with very little air: **chào**, **cha**, **chị**.

**GI** is the same "y" sound as in **dạ**. So **không có gì** ends in "yee".

## Words
| id | vietnamese | english | say | to | accept | sources | checked |
|---|---|---|---|---|---|---|---|
| u1-chao | chào | hello, goodbye | chow, falling | anyone | | svff-greetings; ll-greetings-explained | no |
| u1-con | con | I (to her parents) | kawng, level | parents | | svff-greetings | no |
| u1-cha | cha | father | chah, level | parents | | svff-ch-tr; svff-initials-lesson | no |
| u1-co | cô | a woman about your parents' age | koh, level | anyone | | svff-greetings | no |
| u1-chi | chị | a woman a little older than you | chee, very low | anyone | | svff-greetings | no |
| u1-cam-on | cảm ơn | thank you | kahm uhng, dips then level | anyone | cám ơn | svff-greetings; ll-greetings-explained | no |
| u1-khong-co-gi | không có gì | you're welcome | kohm kaw yee | anyone | hông có gì | ll-greetings-explained; svff-instructions | no |
| u1-xin-loi | xin lỗi | sorry | sin loy, level then dips and rises | anyone | | ll-greetings-explained | no |
| u1-khong-sao | không sao | it's okay | kohm sow, level | anyone | hông sao | ll-greetings-explained; svff-u-o | no |
| u1-u | ừ | yeah (to someone younger) | uh, falling | em | | ll-greetings-explained | no |

## Sentences
| id | vietnamese | english | say | to | accept | sources | checked | decoys |
|---|---|---|---|---|---|---|---|---|
| u1-s-chao-me | Dạ, con chào mẹ. | Hello, Mother. | | parents | Con chào mẹ. | svff-greetings | yes | em; anh |
| u1-s-chao-cha | Dạ, con chào cha. | Hello, Father. | | parents | Con chào cha. | svff-greetings | yes | em; ừ |
| u1-s-chao-co | Dạ, con chào cô. | Hello, to a woman your parents' age. | | anyone | Con chào cô. | svff-greetings | no | chị; anh |
| u1-s-cam-on-me | Dạ, con cảm ơn mẹ. | Thank you, Mother. | | parents | Con cảm ơn mẹ.; Dạ, con cám ơn mẹ. | svff-greetings; ll-greetings-explained | yes | anh; chào |
| u1-s-con-an-roi | Dạ không, con ăn rồi. | No thank you, I have already eaten. | | parents | | ll-greetings-explained; svff-family | yes | ừ; chưa |
| u1-s-cha-khoe | Dạ, cha khỏe không? | How are you, Father? | | parents | Dạ, cha khỏe hông?; Cha khỏe không? | svff-e-eh-2; ll-greetings-explained | yes | con; rồi |
| u1-s-xin-loi-cha | Dạ, con xin lỗi cha. | I'm sorry, Father. | | parents | Con xin lỗi cha. | ll-greetings-explained | yes | chào; em |
| u1-s-u-anh-an-roi | Ừ, anh ăn rồi. | Yeah, I ate. | | em | | ll-greetings-explained; svff-family | yes | con; chưa |

## Questions
```yaml
- type: whos-here
  id: u1-q-l4-door
  scene: Her father opens the door. Say hello.
  options:
    - { vi: Anh chào cha., why: "Anh is for your wife. With her father you are con." }
    - { vi: "Dạ, con chào cha.", why: "Dạ first, then con for yourself and cha for him." }
    - { vi: Chào em., why: "Em is for your wife or somebody younger." }
  answer: 1
- type: whos-here
  id: u1-q-l4-no
  scene: Her mother offers a third bowl. You are full. Say no politely.
  options:
    - { vi: Không., why: "On its own, không sounds rude to somebody older." }
    - { vi: "Ừ, con ăn rồi.", why: "Ừ is for people younger than you, and it means yes." }
    - { vi: "Dạ không, con ăn rồi.", why: "Dạ không is the polite no." }
  answer: 2
- type: whos-here
  id: u1-q-l4-spill
  scene: Your wife spills some water and says xin lỗi. Tell her it's okay.
  options:
    - { vi: "Không sao, em.", why: "Không sao answers a small sorry." }
    - { vi: "Không có gì, em.", why: "Không có gì answers thank you, not sorry." }
    - { vi: "Cảm ơn em.", why: "That thanks her for the spill." }
  answer: 0
- type: fix-it
  id: u1-q-l4-con
  sentence: Dạ, anh cảm ơn mẹ.
  wrong: anh
  right: con
  why: "With her mother you are con. Anh is only for your wife."
- type: real-talk
  id: u1-q-l4-rt-hello
  audio: u1-rt-hello
  ask: Who is the speaker greeting?
  options: [The speaker's child, "A woman old enough to be a grandmother", A friend of the same age]
  answer: 1
  why: "You heard dạ, con chào bà. Dạ and con go up to somebody older, and bà is a grandmother."
- type: real-talk
  id: u1-q-l4-rt-thanks
  audio: u1-rt-thanks
  ask: What is the speaker doing?
  options: [Thanking somebody younger, Thanking somebody older, Saying sorry to somebody younger]
  answer: 0
  why: "You heard cảm ơn em. Em is somebody younger. To her parents you would start with dạ, con."
```

## You may also hear
| vietnamese | note |
|---|---|
| cám ơn | Another common way to say and spell cảm ơn |
