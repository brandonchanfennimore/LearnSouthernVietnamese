---
id: u1-l5
unit: 1
order: 6
title: Who am I to you?
names: []
hello: "In English you're always I. Not here. Today we work out who you are, and it depends on who's listening."
bye: "You know who you are at that table now. Go and invite somebody to eat."
---
## Teach
### The word for I keeps changing
You're the same person all day, but your word for "I" depends on who is listening.

- To your wife: **anh**, and she is **em**
- To her parents: **con**, and they are **mẹ** and **cha**
### It flips when they talk
Now turn the tape over. When your wife says **anh**, she means you. When her mother says **con**, she means you.

So **Con ăn cơm chưa?** from her mother asks if you have eaten.
### Calling somebody
Put **ơi** after the person: **Em ơi! Mẹ ơi!**
### Soft endings
These tiny words at the end carry the mood.

- **nha** makes it friendly: **Anh đi nha.** I'm off, okay?
- **hả** checks something with your wife: **Em ăn rồi hả?** Oh, you ate already?
- **phải không** asks "is that right?" and is safe with everybody.
### Inviting people to eat
Do this and her parents will notice. Say **mời**, then the person, then the food or drink. Before a family meal, invite her parents first: **Con mời cha mẹ ăn cơm.**
### One sound: TH
Hold your hand in front of your mouth for this one. **TH** is not the sound in "thing". It is a "t" with a puff of air after it: **thích**, **thương**.

A plain **t**, as in **tiếng Việt**, has almost no air.

## Words
| id | vietnamese | english | say | to | accept | sources | checked |
|---|---|---|---|---|---|---|---|
| u1-vo | vợ | wife | yuh, very low | anyone | | svff-weekdays; wikipedia-phonology | yes |
| u1-chong | chồng | husband | chohm, falling, lips closed | anyone | | svff-weekdays | no |
| u1-la | là | is, am, are | lah, falling | anyone | | svff-greetings; ll-introduction | no |
| u1-oi | ơi | hey (after a name) | uh-ee, level | anyone | | svff-instructions | no |
| u1-nha-okay | nha | okay? (soft ending) | nyah, level | anyone | | svff-ending-particles; wiktionary | no |
| u1-ha | hả | huh? (checking) | hah, dips then rises | em | | svff-ending-particles; svff-family | no |
| u1-phai-khong | phải không | is that right? | fye kohm | anyone | phải hông | svff-greetings; svff-ending-particles | no |
| u1-moi | mời | to invite | muh-ee, falling | anyone | | svff-family; svff-greetings | no |
| u1-thuong | thương | to love, to care for | tuh-ung with a breath after the t, level | anyone | | wiktionary | yes |

## Sentences
| id | vietnamese | english | say | to | accept | sources | checked | decoys |
|---|---|---|---|---|---|---|---|---|
| u1-s-moi-cha-me | Con mời cha mẹ ăn cơm. | Please eat, Father and Mother. | | parents | Dạ, con mời cha mẹ ăn cơm. | svff-family | yes | em; nha |
| u1-s-me-oi | Mẹ ơi, con đi nha. | Mother, I'm heading out, okay? | | parents | Dạ, mẹ ơi, con đi nha. | svff-ending-particles; svff-instructions | yes | anh; hả |
| u1-s-em-la-vo | Em là vợ anh. | You are my wife. | | em | | svff-greetings; svff-weekdays | yes | chồng; con |
| u1-s-anh-la-chong | Anh là chồng em. | I am your husband. | | em | | svff-greetings; svff-weekdays | yes | vợ; con |
| u1-s-em-an-roi-ha | Em ăn rồi hả? | Oh, you ate already? | | em | | svff-ending-particles; svff-family | yes | con; mời |
| u1-s-em-oi-an-com | Em ơi, ăn cơm nha. | Honey, let's eat, okay? | | em | | svff-instructions; svff-ending-particles | yes | mẹ; hả |
| u1-s-anh-thuong-em | Anh thương em. | I love you. | | em | | wiktionary; ll-address | yes | con; là |
| u1-s-cha-uong-nuoc | Dạ, con mời cha uống nước. | Please have some water, Father. | | parents | Con mời cha uống nước. | svff-family | yes | anh; ăn |

## Questions
```yaml
- type: whos-here
  id: u1-q-l5-invite
  scene: Everybody sits down for dinner. Invite her parents to eat before you start.
  options:
    - { vi: Con mời cha mẹ ăn cơm., why: "You are con. Mời comes before the people you invite." }
    - { vi: "Em ơi, ăn cơm nha.", why: "That is for your wife." }
    - { vi: Anh mời cha mẹ ăn cơm., why: "With her parents you are con, not anh." }
  answer: 0
- type: whos-here
  id: u1-q-l5-leaving
  scene: You are going to the shop. Tell your wife.
  options:
    - { vi: "Mẹ ơi, con đi nha.", why: "That tells her mother." }
    - { vi: Em đi nha., why: "Em is her. That says she is the one leaving." }
    - { vi: "Em ơi, anh đi nha.", why: "Call her with em ơi. You are anh." }
  answer: 2
- type: fix-it
  id: u1-q-l5-u
  sentence: Ừ, con ăn rồi.
  wrong: Ừ
  right: Dạ
  why: "You are con here, so you are talking to somebody older. Use dạ."
- type: casual
  id: u1-q-l5-casual
  from: Em ăn cơm không?
  answer: Em ăn cơm hông?
  accept: []
  why: "Between the two of you, không often becomes hông."
- type: dinner-table
  id: u1-q-l5-dinner
  start: arrive
  turns:
    arrive:
      who: mẹ
      line: Con ăn cơm chưa?
      en: Have you eaten yet?
      replies:
        - { vi: "Dạ, con ăn rồi.", ok: true, reaction: "Mẹ nods and points at the fish anyway.", next: fish }
        - { vi: Ăn rồi., ok: false, reaction: "Mẹ raises an eyebrow. No dạ and no con. Try to start with dạ.", next: fish }
        - { vi: "Ừ, anh ăn rồi.", ok: false, reaction: "The table goes silent. Ừ and anh are for your wife.", next: fish }
    fish:
      who: cha
      line: Con ăn cá được không?
      en: Can you eat fish?
      replies:
        - { vi: "Dạ được, con thích ăn cá lắm.", ok: true, reaction: "Cha puts the best piece in your bowl.", next: thanks }
        - { vi: "Dạ, em thích ăn cá.", ok: false, reaction: "Your wife laughs. With cha you are con, not em.", next: thanks }
        - { vi: "Dạ, cha là cá.", ok: false, reaction: "Cha blinks. You told him that he is a fish.", next: thanks }
    thanks:
      who: cha
      line: Cá ngon không con?
      en: Is the fish good?
      replies:
        - { vi: "Dạ, cá ngon lắm. Con cảm ơn cha.", ok: true, reaction: "Cha smiles and gets you a second piece.", next: null }
        - { vi: "Dạ không, con xin lỗi cha.", ok: false, reaction: "You said it is not good and then apologised. Mẹ takes the plate back.", next: null }
        - { vi: "Không có gì, cha.", ok: false, reaction: "Không có gì answers thank you. Nobody thanked you yet.", next: null }
- type: real-talk
  id: u1-q-l5-rt-offer
  audio: u1-rt-offer
  ask: What is the speaker offering?
  options: [Rice, Fish, Water]
  answer: 2
  why: "You heard chị mời em uống nước. Mời invites, and uống nước is to drink water."
- type: real-talk
  id: u1-q-l5-rt-right-person
  audio: u1-rt-right-person
  ask: What does the speaker want to know?
  options: ["If this is the right person", "If this person has eaten", "If this person wants to leave"]
  answer: 0
  why: "You heard chị là chị Mai phải không? Phải không at the end asks if that is right."
```

## You may also hear
| vietnamese | note |
|---|---|
| tía | Another word for father |
