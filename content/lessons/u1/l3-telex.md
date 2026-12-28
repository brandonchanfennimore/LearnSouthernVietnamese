---
id: u1-l3
unit: 1
order: 3
title: Typing with Telex
names: []
hello: "No new words from me today. Today your fingers learn to type the ones you know, with every mark in the right place."
bye: "Now you can text your wife with all the marks on. From here on I'll ask you to type."
---
## Teach
### Turn it on
First your Mac needs a Vietnamese keyboard. Open System Settings, then Keyboard. Next to Text Input click Edit, add a keyboard, search for Vietnamese and pick **Telex**.

Press Control and Space to switch between English and Vietnamese.
### Letters: press twice, or add w
For the vowel marks and đ, you spell them with extra letters.

- **aa** gives â, **ee** gives ê, **oo** gives ô
- **aw** gives ă, **ow** gives ơ, **uw** gives ư
- **dd** gives đ
### Tones: one key after the word
Finish the word first, then press its tone.

- **s** rising: mas gives má
- **f** falling: maf gives mà
- **r** hook: hoir gives hỏi
- **x** wave: Myx gives Mỹ
- **j** dot: mej gives mẹ
### Put them together
Vowel mark, then tone. Type these with me.

- **nhaf** gives nhà
- **phowr** gives phở
- **baf ddi Myx** gives bà đi Mỹ

Wrong tone? Type another tone key. The last one wins, and **z** takes it off.
### Nothing new today
That's the whole trick. I'll only ask for words from lessons 1 and 2.

## Sentences
| id | vietnamese | english | say | to | accept | sources | checked | decoys |
|---|---|---|---|---|---|---|---|---|
| u1-s-ba-di-my-chua | Bà đi Mỹ chưa? | Has Grandmother gone to America yet? | | anyone | | svff-family; ll-introduction | no | rồi; ba |
| u1-s-ma-an-pho-chua | Má ăn phở chưa? | Has Mom eaten pho yet? | | anyone | | svff-six-tones; svff-alphabet | no | mà; rồi |
| u1-s-ba-ma-o-nha | Ba má ở nhà. | Mom and Dad are at home. | | anyone | | svff-family | no | bà; đi |
| u1-s-da-ba-an-roi | Dạ, ba ăn cơm rồi. | Yes, Dad has eaten. | | parents | | svff-family; ll-greetings-explained | no | bà; chưa |
| u1-s-me-di-banh-mi | Mẹ đi ăn bánh mì rồi. | Mother has gone out for banh mi. | | anyone | | svff-family; svff-banh-mi | no | chưa; ở |
| u1-s-ba-o-nha-ma | Bà ở nhà, mà ba đi rồi. | Grandmother is at home, but Dad has left. | | anyone | | svff-family; svff-tones-basics | no | má; chưa |

## Questions
```yaml
- type: fix-it
  id: u1-q-l3-ma
  sentence: Mà ăn cơm rồi.
  wrong: Mà
  right: Má
  why: "Mà means but. Mom is má, typed mas."
- type: fix-it
  id: u1-q-l3-yet
  sentence: Mẹ ăn phở rồi?
  wrong: rồi
  right: chưa
  why: "To ask if it has happened yet, end with chưa. It is typed chuwa."
- type: whos-here
  id: u1-q-l3-grandma
  scene: You are texting your wife. Tell her Grandmother is at home.
  options:
    - { vi: Ba ở nhà., why: "With no mark, ba is Dad. Add f to get bà." }
    - { vi: Bà ở nhà., why: "Bà is Grandmother, typed baf." }
    - { vi: Bà ở Mỹ., why: "That says Grandmother is in America." }
  answer: 1
```
