---
id: u1-l1
unit: 1
order: 1
title: Letters and sounds
names: []
hello: "I'm Cát-sét, and I'm a cassette player, so I teach with tapes. I'll play you people from Saigon, and you say it back to me. First, what all those little marks are for."
bye: "Ten words, and you can already say that Dad is at home. Next time we train your ear."
---
## Teach
### Two kinds of marks
Those marks scare everybody at first. There are only two kinds.

- **Tone marks** change how your voice moves.
- **Vowel marks** change the sound of the letter.

A word can have both. Watch me build **phở**:

- **pho** plain letters
- **phơ** the little horn makes a new vowel
- **phở** the hook on top adds the tone
### Dad and mom
**Ba** is dad and **má** is mom. Southerners also use them together: **ba má** means parents.

Your wife's family says **cha** and **mẹ**. We'll get to those soon.
### [words]
### Tone marks
A different mark makes a different word. **Ba** is dad, but **bà** is grandmother.

I drew what your voice does, from high to low. Play each one and hum along.

- [tone] **ba** no mark: stay level
- [tone] **má** go up
- [tone] **nhà** fall a little and stay low
- [tone] **ở** dip down, then rise
- [tone] **Mỹ** in the South, the same tone as ở
- [tone] **dạ** go very low

Don't memorize these yet. We'll drill them together in lesson 2.
### Two kinds of D
This one catches everybody. **Dạ** starts with a plain d. In the South that is a "y" sound: "yah".

**Đi** starts with a crossed đ. That one is close to an English "d": "dee".
### [words]
### Vowel marks
Think of these as extra letters. Copy the lips I drew. The English sounds are only close.

- [mouth] **ă** a short "ah", as in **ăn**
- [mouth] **â** a short "uh"
- [mouth] **ê** like "ay" in "say"
- [mouth] **ô** like "o" in "hope", as in **cô**
- [mouth] **ơ** a longer "uh", as in **ở**
- [mouth] **ư** say "oo" with a smile, as in **ừ**
### Endings move to the back
Listen for this on my tapes. Many words that end in **n** sound like they end in "ng". **Ăn**, to eat, sounds like "ang".

**Cơm** ends in m, so it closes the lips like in English.
### [words]
### NH is one sound
**Nhà** starts like the "ny" in "canyon".

At the end of a word it is different. **Bánh** ends in a short, clean "n".
### Your first sentences
Now put words together. Say who, then what they do. The verb never changes, so you can stop worrying about that.

- **Má ăn cơm.** Mom eats.
- **Ba ở nhà.** Dad is at home.

## Words
| id | vietnamese | english | say | to | accept | sources | checked |
|---|---|---|---|---|---|---|---|
| u1-ba | ba | dad | bah, level | anyone | | svff-family; svff-six-tones | no |
| u1-ma | má | mom | mah, rising | anyone | | svff-tones-basics; wiktionary | no |
| u1-da | dạ | yes (polite) | yah, very low | parents | | svff-initials-lesson; ll-greetings-explained | no |
| u1-com | cơm | rice, a meal | kuhm, level | anyone | | svff-six-tones | no |
| u1-an | ăn | to eat | ang, short and level | anyone | | svff-tones-basics | no |
| u1-di | đi | to go | dee, level | anyone | | svff-initials-lesson; svff-transport | no |
| u1-o | ở | to be at a place | uh, dips then rises | anyone | | svff-family | no |
| u1-nha | nhà | house, home | nyah, falling | anyone | | svff-tones-basics; svff-n-nh-ng | no |
| u1-pho | phở | pho | fuh, dips then rises | anyone | | svff-alphabet; ll-alphabet-tones | no |
| u1-banh-mi | bánh mì | bread, banh mi | bun mee, rising then falling | anyone | | svff-banh-mi | no |

## Sentences
| id | vietnamese | english | say | to | accept | sources | checked | decoys |
|---|---|---|---|---|---|---|---|---|
| u1-s-ba-ma-an | Ba má ăn cơm. | Mom and Dad are eating. | | anyone | | svff-tones-basics; svff-family | yes | đi; nhà |
| u1-s-ba-o-nha | Ba ở nhà. | Dad is at home. | | anyone | | svff-family | yes | đi; ăn |
| u1-s-ma-an-banh-mi | Má ăn bánh mì. | Mom is eating a banh mi. | | anyone | | svff-six-tones; svff-banh-mi | yes | phở; ở |
| u1-s-ba-an-pho | Ba ăn phở. | Dad is eating pho. | | anyone | | svff-six-tones; svff-alphabet | yes | cơm; đi |
| u1-s-di-an-pho | Ba má đi ăn phở. | Mom and Dad are going out for pho. | | anyone | | svff-ending-particles; svff-alphabet | yes | ở; nhà |
| u1-s-da-o-nha | Dạ, má ở nhà. | Yes, Mom is at home. | | parents | | svff-family; ll-greetings-explained | yes | đi; ba |

## Questions
```yaml
- type: whos-here
  id: u1-q-l1-yes
  scene: Her mother asks if you want to eat. Say yes politely.
  options:
    - { vi: Dạ., why: "Dạ is the polite yes for anybody older than you." }
    - { vi: Đi., why: "Đi means to go. Look at the crossed đ." }
    - { vi: Cơm., why: "Cơm means rice or a meal. It does not say yes." }
  answer: 0
- type: whos-here
  id: u1-q-l1-home
  scene: Somebody calls and asks where Dad is. He is on the sofa.
  options:
    - { vi: Ba đi ăn phở., why: "That says Dad is going out for pho." }
    - { vi: Ba ở nhà., why: "Ở tells where somebody is." }
    - { vi: Má ở nhà., why: "Má is Mom. They asked about Dad." }
  answer: 1
- type: real-talk
  id: u1-q-l1-rt-home
  audio: u1-rt-at-home
  ask: Where is this person?
  options: [At home, On the way out, At a pho shop]
  answer: 0
  why: "You heard ở nhà, at home."
```

## You may also hear
| vietnamese | note |
|---|---|
| vô | Southerners often say this for "come in" or "into" |
