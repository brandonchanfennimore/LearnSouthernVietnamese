---
id: u1-l3
unit: 1
order: 3
title: Typing with Telex
names: []
---
## Teach
### Turn it on
On your Mac open System Settings, then Keyboard. Next to Text Input click Edit, add a keyboard, search for Vietnamese and pick **Telex**.

Press Control and Space to switch between English and Vietnamese.
### Letters: press twice, or add w
- **aa** gives â, **ee** gives ê, **oo** gives ô
- **aw** gives ă, **ow** gives ơ, **uw** gives ư
- **dd** gives đ
### Tones: one key after the word
- **s** rising: mas gives má
- **f** falling: maf gives mà
- **r** hook: hoir gives hỏi
- **x** wave: Myx gives Mỹ
- **j** dot: mej gives mẹ
### Put them together
- **khoong** gives không
- **nuwowcs** gives nước
- **dduwowcj** gives được

Wrong tone? Type another tone key. The last one wins, and **z** takes it off.
### No, and yes or no?
**Không** before the verb says no. At the end it asks a yes or no question.

- **Anh không uống.** I do not drink.
- **Em uống nước không?** Do you want some water?

You will often hear it as **hông** in the South. With your wife you are **anh** and she is **em**.

## Words
| id | vietnamese | english | say | to | accept | sources | checked |
|---|---|---|---|---|---|---|---|
| u1-anh | anh | I (to your wife) | an, short and level | em | | ll-address; svff-family | no |
| u1-em | em | you (to your wife) | em, level | em | | svff-greetings; ll-address | no |
| u1-khong | không | no, not | kohm, lips closed | anyone | hông | ll-greetings-explained; wiktionary | no |
| u1-duoc | được | can, okay | duh-uk, very low | anyone | | ll-address; svff-instructions | no |
| u1-uong | uống | to drink | oo-ung, rising | anyone | | svff-family | no |
| u1-nuoc | nước | water | nuh-uk, rising | anyone | | svff-family | no |
| u1-ngon | ngon | tasty | ngawng, level | anyone | | svff-how-much | no |
| u1-lam | lắm | very | lahm, short and rising | anyone | | svff-how-much | no |
| u1-thich | thích | to like | tit with a breath after the t, rising | anyone | | svff-six-tones; ll-introduction | no |
| u1-tieng-viet | tiếng Việt | the Vietnamese language | teeng yuk, rising then very low | anyone | | ll-introduction | no |

## Sentences
| id | vietnamese | english | say | to | accept | sources | checked | decoys |
|---|---|---|---|---|---|---|---|---|
| u1-s-em-uong-nuoc | Em uống nước không? | Do you want some water? | | em | Em uống nước hông? | svff-family; wiktionary | yes | ăn; chưa |
| u1-s-anh-khong-uong | Anh không uống. | I'm not drinking. | | em | Anh hông uống. | svff-family; wiktionary | yes | ăn; em |
| u1-s-pho-ngon | Phở ngon lắm. | The pho is very tasty. | | anyone | | svff-how-much; svff-alphabet | yes | thích; không |
| u1-s-em-thich-pho | Em thích ăn phở không? | Do you like pho? | | em | Em thích ăn phở hông? | svff-six-tones; wiktionary | yes | uống; lắm |
| u1-s-anh-thich-tv | Anh thích tiếng Việt. | I like Vietnamese. | | em | | ll-introduction | yes | em; ngon |
| u1-s-em-an-duoc | Em ăn cá được không? | Can you eat fish? | | em | Em ăn cá được hông? | ll-address; svff-instructions | yes | uống; rồi |

## Questions
```yaml
- type: fix-it
  id: u1-q-l3-ma
  sentence: Mà ăn cơm rồi.
  wrong: Mà
  right: Má
  why: "Mà means but. Mom is má, typed mas."
- type: fix-it
  id: u1-q-l3-drink
  sentence: Em ăn nước không?
  wrong: ăn
  right: uống
  why: "You eat food and drink water. Uống is typed uoongs."
- type: casual
  id: u1-q-l3-hong
  from: Em uống nước không?
  answer: Em uống nước hông?
  accept: []
  why: "Between the two of you, không often becomes hông."
- type: whos-here
  id: u1-q-l3-pho
  scene: Your wife made pho and wants to know what you think. It is great.
  options:
    - { vi: Phở không ngon., why: "Không before ngon says it is not tasty." }
    - { vi: Phở ngon lắm., why: "Lắm goes after ngon and makes it stronger." }
    - { vi: Em ăn phở không?, why: "That asks her if she wants pho." }
  answer: 1
- type: real-talk
  id: u1-q-l3-rt-drink
  audio: u1-rt-no-drink
  ask: Does the speaker want a drink?
  options: ["Yes, some water", "No", "Not water, but pho is fine"]
  answer: 1
  why: "You heard thôi, em không uống đâu. Không before uống says no, and thôi and đâu soften it."
- type: real-talk
  id: u1-q-l3-rt-cooking
  audio: u1-rt-cooking
  ask: What does the speaker say about Mother?
  options: [Her cooking is very tasty, She does not want to eat, She has eaten already]
  answer: 0
  why: "You heard mẹ nấu ăn rất ngon. Nấu ăn is to cook, and rất ngon means very tasty."
```

## You may also hear
| vietnamese | note |
|---|---|
| hông | The Southern casual form of không |
| hổng | Another casual form of không |
