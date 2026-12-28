---
id: u1-l7
unit: 1
order: 7
title: What's your name?
names: [Lan]
hello: "Families talk fast, faster than my tapes. Today I give you the words for getting un-lost, and for asking somebody's name."
bye: "That was the last lesson of my unit. When you're ready, come and fight me for it."
---
## Teach
### When you are lost
Everybody gets lost. Here are three things to say when her family talks too fast. With her parents, start with **dạ**.

- **Con không hiểu.** I don't understand.
- **Mẹ nói lại được không?** Can you say that again?
- **Em nói chậm nha.** Speak slowly, okay?
### Names
Names are easy, because they work like English. **Tên** is name. Say who, then **tên là**, then the name.

- **Chị tên là Lan.** My name is Lan.

For yourself with her parents, say **con tên là** and then your own name.
### Asking politely
**Cho hỏi** means "may I ask". It softens the question after it.

**Cho hỏi, chị tên là gì?** May I ask, what is your name?
### What and where go at the end
Leave the word order alone. English moves the question word to the front. Vietnamese leaves it where the answer goes.

- **Chị tên là gì?** You are named what?
- **Nhà em ở đâu?** Your home is where?
### One sound: Â
Last sound of the unit. **Chậm** has the short "uh" of **â**. The dot takes it very low, and your lips close on the **m**.

## Words
| id | vietnamese | english | say | to | accept | sources | checked |
|---|---|---|---|---|---|---|---|
| u1-ten | tên | name | tuhn, level | anyone | | svff-greetings; ll-introduction | no |
| u1-gi | gì | what | yee, falling | anyone | | svff-greetings; svff-family | no |
| u1-dau | đâu | where | dow, level | anyone | | svff-family; svff-initials-lesson | no |
| u1-cho-hoi | cho hỏi | may I ask | chaw hoy, level then dips and rises | anyone | | svff-greetings | no |
| u1-hieu | hiểu | to understand | hyoo, dips then rises | anyone | | svff-ends-in-u | no |
| u1-noi | nói | to speak, to say | noy, rising | anyone | | svff-how-much; svff-family | no |
| u1-lai | lại | again | lye, very low | anyone | | svff-weekdays | no |
| u1-cham | chậm | slow, slowly | chuhm, very low | anyone | | svff-greetings; svff-weekdays | no |
| u1-giup | giúp | to help | yoop, rising | anyone | | svff-instructions | no |

## Sentences
| id | vietnamese | english | say | to | accept | sources | checked | decoys |
|---|---|---|---|---|---|---|---|---|
| u1-s-cho-hoi-ten | Cho hỏi, chị tên là gì? | May I ask, what is your name? | | anyone | Cho hỏi, chị tên gì?; Chị tên là gì?; Chị tên gì? | svff-greetings | no | đâu; con |
| u1-s-chi-ten-lan | Chị tên là Lan. | My name is Lan. (said by a woman a little older than you) | | anyone | Chị tên Lan. | svff-greetings | no | gì; em |
| u1-s-nha-em-o-dau | Nhà em ở đâu? | Where is your home? | | em | | svff-family | no | gì; đi |
| u1-s-con-khong-hieu | Dạ, con không hiểu. | I don't understand. | | parents | Con không hiểu.; Dạ, con hông hiểu. | svff-ends-in-u; ll-greetings-explained | no | anh; nói |
| u1-s-me-noi-lai | Dạ, mẹ nói lại được không? | Can you say that again, Mother? | | parents | Mẹ nói lại được không?; Dạ, mẹ nói lại được hông? | svff-weekdays; svff-instructions | no | chậm; đâu |
| u1-s-em-noi-cham | Em nói chậm nha. | Speak slowly, okay? | | em | | svff-weekdays; svff-instructions | no | lại; mẹ |
| u1-s-giup-anh | Em ơi, giúp anh nha. | Honey, help me, okay? | | em | | svff-instructions | no | hiểu; con |
| u1-s-con-di-dau | Con đi đâu? | Where are you going? (her mother asks you) | | anyone | | svff-initials-lesson; svff-greetings | no | gì; ở |

## Questions
```yaml
- type: whos-here
  id: u1-q-l7-lost
  scene: Her father tells a long story and looks at you. You did not follow it.
  options:
    - { vi: "Dạ, con không hiểu.", why: "Dạ keeps it polite, and con is you." }
    - { vi: "Anh không hiểu.", why: "Anh is for your wife. With her father you are con." }
    - { vi: "Dạ, con hiểu rồi.", why: "That says you understood. He will carry on." }
  answer: 0
- type: whos-here
  id: u1-q-l7-again
  scene: Her mother asked you something and you missed it. Ask her to say it again.
  options:
    - { vi: "Dạ, mẹ nói chậm lắm.", why: "That says she speaks very slowly." }
    - { vi: "Em nói lại nha.", why: "Em is for your wife." }
    - { vi: "Dạ, mẹ nói lại được không?", why: "Lại means again, and được không makes it a request." }
  answer: 2
- type: whos-here
  id: u1-q-l7-name
  scene: At a party you meet a woman a little older than you. Ask her name.
  options:
    - { vi: "Nhà chị ở đâu?", why: "That asks where she lives." }
    - { vi: "Cho hỏi, chị tên là gì?", why: "Cho hỏi makes it polite, and gì asks what." }
    - { vi: "Chị là gì?", why: "Without tên, that asks what she is." }
  answer: 1
- type: fix-it
  id: u1-q-l7-where
  sentence: Nhà em ở gì?
  wrong: gì
  right: đâu
  why: "Gì asks what. Đâu asks where."
- type: casual
  id: u1-q-l7-casual
  from: Em hiểu không?
  answer: Em hiểu hông?
  accept: []
  why: "Between the two of you, không often becomes hông."
- type: real-talk
  id: u1-q-l7-rt-name
  audio: u1-rt-name
  ask: What does the speaker want to know?
  options: ["Somebody's name", "Where somebody lives", "If somebody has eaten"]
  answer: 0
  why: "You heard dạ, em chào chị, then cho hỏi, chị tên là gì? Gì asks what, and tên is name."
- type: real-talk
  id: u1-q-l7-rt-slower
  audio: u1-rt-slower
  ask: This is a teacher. What will you hear next?
  options: ["A new conversation", "The same thing, more slowly", "The same thing, faster"]
  answer: 1
  why: "You heard một lần nữa, one more time, and chậm hơn, slower."
```

## You may also hear
| vietnamese | note |
|---|---|
| ai | Who. You will learn it with the family words in unit 2 |
