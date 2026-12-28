# I Don't Speak Vietnamese: design

Date: 2026-12-26. Status: approved by the owner on 2026-12-26.

Items marked **(call)** were decided by the designer, not by the owner. They are open to correction.

## 1. Why this exists

The owner's wife is Southern Vietnamese. Duolingo teaches Northern Vietnamese. The owner wants a Duolingo-style game that teaches the language their wife's family speaks.

**Success, six months in:** the owner talks with their wife and her parents about everyday life. This is a picture of success, not a deadline (call). If time runs short, new worlds are simplified before lessons are.

### Goals

- Teach Southern vocabulary, pronunciation and everyday grammar, for a complete beginner.
- Teach two ways of speaking side by side: casual with the wife, respectful with her parents.
- Keep all knowledge in linked `.md` files with sources, and build lessons and Anki decks from them.
- Make it easy to add new videos and resources later.
- Feel like a game: levels, varied questions, boss fights, a pixel world.
- Teach Telex typing.

### Non-goals

- Other users, accounts, hosting, a server or a phone app.
- Shopping, directions and travel. These may come after unit 8.
- Automatic pronunciation grading. Free tools cannot be trusted to judge Southern tones.
- Questions written by AI while playing.

### What would make this a failure

- Teaching a Northern word, sound or voice as the correct answer.
- Teaching something wrong that nobody could trace back to a source.
- Lessons that all feel the same.

## 2. Constraints

- One person, on one Mac, in a desktop browser. The owner starts it locally.
- React and Vite.
- Free tools preferred. Nothing that costs money is used without asking the owner.
- YouTube clips stay on this Mac. They are kept out of git and never published. Cutting them breaks YouTube's terms even for private use; the owner has been told. The owner approves the list of videos before anything is downloaded.

## 3. Approaches considered

How `.md` files become lessons:

| | Approach | Good | Bad |
|---|---|---|---|
| **A, chosen** | Each lesson `.md` file is the lesson. A script builds questions and Anki decks from it. | One correction fixes the game and the flashcards. | Files need a consistent layout. Generated questions can feel samey. |
| B | `.md` files are notes. Lessons are written separately. | Most freedom per lesson. | Three places to correct, which drift apart. |
| C | AI writes questions during play. | Endless variety. | Unchecked or Northern Vietnamese can slip in. Usually costs money. |

The owner picked A and asked for creative, varied questions. Section 6 answers A's weakness.

## 4. Course

### Who says what

The owner is *anh* and their wife is *em*. Her parents are *mẹ* and *cha*, and the owner is *con* to them. *Ba* and *má* are taught as words the owner will hear.

- **Casual (wife):** endings such as *nha*, *nè*, *hen*, and *hông* for *không*.
- **Respectful (parents):** calls themself *con*, opens replies with *dạ*.
- Something correct but too casual for her parents is marked wrong, with the reason.
- A Northern word appears only in a "you may also hear" note. It is never an answer.

### Which Southern speech

Saigon speech is the standard, chosen by the owner. Mekong Delta differences go in "you may also hear" notes.

### Units

Each unit has about 5 to 7 lessons and a boss. Each unit has its own teacher, who becomes its boss, and its own world.

| Unit | Teacher | World |
|---|---|---|
| 1. Sounds, tones, Telex, greetings | Cát-sét, cassette radio | Mekong morning (mockup drawn) |
| 2. Family and what to call people | Nghé, buffalo calf | Rice fields and family house |
| 3. Food and mealtimes | Thầy Hủ Tiếu, noodle sage | Saigon evening (mockup drawn) |
| 4. Routine, time, plans | Tí Xe Ôm, motorbike kid | Morning rush at Bến Thành clock tower |
| 5. Home, chores, helping | Cơm, rice cooker robot | Family kitchen |
| 6. Health and feelings | Xoài, mango | Fruit orchard on a canal |
| 7. Work, weekend, telling stories | Sáu Sấu, crocodile ferryman | Floating market at dusk |
| 8. Visits, Tết, celebrations | Thanh, dragon fruit | Tết flower street with yellow *mai* |

### What each unit must cover (call)

Added 2026-12-28 after the [lesson plan audit](../../lesson-plan-audit.md). Topics alone let grammar and numbers slip through. A unit is not finished until its row is taught. Words and patterns still need a Southern source before a lesson uses them.

| Unit | Grammar | Numbers and question words |
|---|---|---|
| 1 | Word order, *rồi*, *chưa*, *không*, *được không*, *lắm*, *là*, *mời*, verb + *lại* | *gì*, *đâu* |
| 2 | Belonging (*của*, or nothing: *nhà em*), *có* for have, *này* and *đó*, *người* for counting people, *với* | 1 to 10, ages (*mấy tuổi*), *ai*, *mấy* |
| 3 | Counting words for food (*cái, con, tô, ly, chén*), *muốn*, *cho* + person + food, *quá* and *lắm*, *thêm* | 11 to 99, prices with *ngàn*, *bao nhiêu* |
| 4 | Time first in the sentence, *đang*, *sẽ*, *trước* and *sau*, *từ ... tới* | Clock time, days, dates, *mấy giờ*, *khi nào* |
| 5 | Asking a favour (*giúp*, *dùm*), *đừng*, *để*, where things are (*trên, dưới, trong*) | *ở đâu* with places in the house |
| 6 | *bị* and *được*, *thấy* + feeling, *nên*, *hơn* | *sao*, *làm sao* |
| 7 | *đã* and *rồi*, *từng*, *vì* and *nên*, *khi*, *mà* for joining | *tại sao*, *bao lâu* |
| 8 | Wishes with *chúc*, *nếu ... thì*, *cho* meaning for, politer *dạ* replies | Years, lucky money, *bao nhiêu tuổi* |

Each lesson after the first three also has one short card on a sound that has not been taught yet.

### Unit 1 lessons (call)

1. Letters and sounds, taught through a few real words such as *dạ*, *ba*, *má* and *cơm*
2. Southern tones
3. Typing with Telex, using only words from lessons 1 and 2
4. Do you want some? (*không*, *thích*, *lắm*, *được không*)
5. Hello and *dạ*
6. Who am I to you? (*anh, em, con, mẹ, cha*)
7. What's your name? Names, *gì*, *đâu*, and what to say when you are lost
8. Boss: Cát-sét

**Unit 1 is finished and played through by the owner before unit 2 starts,** so mistakes do not spread.

### Telex

Uses the Vietnamese Telex keyboard built into macOS, so the skill works everywhere. The lesson shows how to turn it on; the owner changes the setting.

- Letters: `aa` â, `aw` ă, `ee` ê, `oo` ô, `ow` ơ, `uw` ư, `dd` đ
- Tones: `s` sắc, `f` huyền, `r` hỏi, `x` ngã, `j` nặng
- Example: `mej` gives *mẹ*

Typing questions start in lesson 3. Lessons 1 and 2 use none. Key hints show in full through unit 1, only after a mistake in unit 2, and only on request from unit 3 (call).

## 5. Content files

```
content/
  README.md            map of every file, and what is still unchecked
  reference/           sounds, tones, telex, who-to-call-what, endings,
                       grammar, southern-vs-northern, merged-sounds
  sources/             one file per video, site or book
  lessons/u1/l1-letters-and-sounds.md ...
```

Files link to each other with ordinary Markdown links.

**A source file** holds the link, who is speaking and which region they come from, timestamps, and notes in our own words. It does not hold full transcripts.

**A lesson file** has settings at the top (id, unit, order, title, sources) and these sections:

- **Teach:** 3 to 6 short cards shown before the questions.
- **Words:** a table with id, Vietnamese, English, how it sounds, who it is said to, other accepted answers, sources, checked.
- **Sentences:** the same columns. May list words that make good wrong answers.
- **Questions:** handwritten questions.
- **You may also hear:** Northern or regional variants.

Ids never change once used. Audio, Anki cards and saved progress depend on them.

### Accuracy

- Every word and sentence names at least one Southern source. Without one, the build fails. A second source is added when one is found, but is not required.
- "Southern" means the speaker or author is identified as Southern, or the source labels the usage as Southern. A general dictionary can confirm spelling and meaning but is not enough alone (call).
- A sentence we write ourselves uses only sourced words and a grammar pattern found in a Southern source (call).
- **The wife checks when she can, set by the owner.** Units keep moving without her. Each word and sentence has a `checked` column, which stays `no` until she or another native Southern speaker confirms it. Unchecked items show a small "not checked yet" mark in the game.
- Each unit gets one short list of its unchecked items, generated by the build, so she can look through it in one sitting (call).
- Acceptable sources are the owner's videos, published dictionaries, textbooks and linguistics papers, established Southern Vietnamese teaching sites, and native Southern speakers the owner knows (call).
- Research and reference files can start before the owner's videos arrive. If the videos leave a gap, more videos are proposed to the owner, never downloaded without approval.
- Lessons follow the unit list, not whatever the videos happen to cover (call).
- When sources disagree: the wife's correction wins, then the owner's videos, then other research. The disagreement is written down in the reference file.

### Adding a resource later

Add a source file, compare it with the reference files, then update existing lessons or write new ones. Report to the owner what changed and what conflicted.

### Build check

One command turns the lesson files into game data and Anki decks. It stops with a clear message for: a missing Southern source, a duplicate id, a Northern-only word used as an answer, a listening question between sounds that merge in the South, a link to missing audio, or a sentence using a word not taught yet.

## 6. Questions

| Type | What happens | Made from |
|---|---|---|
| Tone catch | Hear a word, pick the tone shape | Words |
| Two tones | Hear a two-syllable word, pick both tones. From lesson 3 on, two in each lesson | Words |
| Sound-alikes | Pick which of two similar words was said | Words |
| Listen for the meaning | Hear it with nothing written, pick the English. The Vietnamese appears only after a miss | Words, sentences |
| Dictation | Hear it, type it | Words, sentences |
| Real talk | Play a clip, answer what the speaker wants | Handwritten |
| Word tiles | Put a sentence in order | Sentences |
| Fill the blank | Pick or type the missing word | Sentences |
| Type it (call) | See English, type Vietnamese | Words, sentences |
| Match up (call) | Pair words with meanings | Words |
| Fix it | Find and correct the one wrong word | Handwritten |
| Make it casual | Turn a neutral line into how you'd say it to *em* | Handwritten |
| Who's here? | Same moment, choose the line for the person present | Handwritten |
| Dinner table | Branching chat with *cha* and *mẹ*, who react | Handwritten |
| Kitchen hunt | Hear an instruction, click the object | Handwritten, plus a scene |
| Family tree | Work out who someone is and what to call them | Handwritten |
| Say it back | Record, compare with the original, rate yourself | Words, sentences |

"Type it" and "Match up" cover the "type out words" and vocab quiz parts of the original request.

- A lesson has about 15 questions, uses at least 6 types (4 in lessons 1 and 2, which have no typing) (call), and never repeats a type back to back. The tone lesson is the exception: `drill: tones` in its settings opens it with 11 tone questions (two tones at a time, all five, then words that differ only by tone), for about 23 in all.
- It brings in up to 10 new words and mixes in earlier words due for review (call). A lesson with no new words, such as Telex, asks about six earlier words instead.
- **Sounds that merge in the South are never set against each other by ear.** Hỏi and ngã are the known case. Research must list the others in `merged-sounds.md` before any listening question is written. Spelling still matters in typing questions.
- When a word's sound cannot settle its spelling, dictation also shows the English meaning, so the word can be known. A wrong spelling there gets the note "these sound the same in the South" along with the normal retry (call). Tone catch offers hỏi and ngã as one combined choice.
- Kitchen hunt first appears in unit 3 and Family tree in unit 2 (call).

After an answer, a word is also shown inside a sentence from its lesson. The same sentence is on the back of its Anki card.

### Marking

- A wrong tone is wrong. The game shows which mark was off and gives one retry.
- Capitals, punctuation and extra spaces are ignored. Both tone placements, *hòa* and *hoà*, are accepted.
- Pressing Enter to finish a Telex letter must not submit the answer.
- A question missed in a lesson comes back at the end of it. Lessons cannot be failed (call).

### Boss

About 20 questions from the whole unit, covering vocab and grammar, with every lesson in it. A right answer hits the teacher. A wrong one costs one of 5 hearts, with no retry (call). Losing offers practice on the missed words, then another go. Winning unlocks the next unit.

### Ways to practise a unit

Each unit page has three tabs.

- **Learn** is the lesson path. The teacher gives the whole lesson in the first person: a greeting, the cards, then each new word one at a time with its recording. Every few words he plays one back and asks which it was. That check is not scored. The questions follow.
- **Flashcards** uses the same cards as Anki, 20 at a time, from finished lessons. Cards that are due come first. Every lesson and the whole unit can be downloaded as an Anki deck.
- **Games** takes one or two minutes a game and only uses words from finished lessons. Games save a best score and feed the review schedule, but give no XP.
  - Lily hop: hear a word and jump to the pad that says it. Three splashes end it.
  - Draw the voice: hear a word and draw its pitch. One retry.
  - Load the boats: type the Vietnamese a boat asks for before it drifts away. A missed boat returns once with its word showing.
  - Who is it for?: send a line to em's phone or her parents' table.

## 7. Audio

Each word and sentence can have several recordings. The game uses the best available:

1. **Family recording,** if the wife or her family are willing: drop in a file named with the word's id.
2. **YouTube clip:** a list of video, start and end times. A script cuts them with `yt-dlp` and `ffmpeg`, both already installed.
3. **Generated Southern voice:** made in advance and saved as files.

**Generated voice trial:** make about 20 unit 1 samples with VieNeu-TTS, which is free, runs offline and lists Southern voices. They are compared with clips of Southern speakers against a written list of Southern sound features from the reference files, such as merged hỏi and ngã. The owner is a beginner and cannot judge accent alone, so a voice that misses any listed feature is rejected (call). A voice that passes is used straight away, and replaced if the wife later says it sounds wrong. If they fail, try FPT.AI's free tier, for which the owner would create the account. If that fails, use only recordings and clips.

No YouTuber's voice is cloned. The wife's voice is cloned only if she agrees.

The trial happens before unit 1's lessons are written, because lessons 1 and 2 cannot work without sound. A word with no Southern audio gets no listening questions and is listed as missing. A Northern voice is never used as a stand-in, including the voice built into macOS.

**Hands-free listening** loops over everything from finished lessons that has a recording: sound alone, a gap to say it aloud, then again with the words and meaning. It gives no XP and does not count as review.

Say it back recordings are never saved or sent anywhere.

## 8. Anki

One deck per lesson, grouped by unit, as `.apkg` files with audio included. Each word gives two cards: Vietnamese to English and English to Vietnamese. Sentences give one card, English to Vietnamese (call). Re-importing a corrected deck updates existing cards and keeps study history, because cards are tied to word ids. `npm run anki` writes the decks to `public/anki/`, plus one deck for each whole unit, and the Flashcards tab downloads them from there. `npm start` builds them too.

## 9. Look

The approved mockup is in `.superpowers/brainstorm/39010-1798322994/content/worlds-and-teachers-v2.html`. Its drawing code may be cleaned up and reused.

- Pixel art in the spirit of Codédex: dark navy interface, wide detailed landscapes, chunky yellow buttons.
- Worlds are drawn at 480×210 and scaled up with hard edges, with small movements such as boats, birds and traffic.
- All text uses Mekong Pixel, which is VT323 with redrawn Vietnamese marks (`scripts/build-font.py`). Body text gets taller line spacing so stacked marks have room. The font is stored in the project so the game works offline.
- Characters are original. Each has normal, blink, right-answer and wrong-answer faces.
- Thầy Phở becomes Thầy Hủ Tiếu, with the bowl redrawn. The lantern covering the *HỦ TIẾU* sign moves.
- Sound effects are made in the browser (`src/ui/sfx.ts`), with an on/off button in the top bar. Recordings wait for an effect to finish.
- During lessons, cards and games the world behind is darkened and still, and the teacher's speech box has a light edge.
- Each new world is drawn when its unit is built.
- Movement stops when the Mac's reduced-motion setting is on. Everything works by keyboard.

**Screens:** course map, unit page, lesson, flashcards, games, boss, results, practice, hands-free listening, settings.

## 10. Progress

Saved in the browser: finished lessons, XP, level, day streak, and how well each word is known. Missed words come back sooner and known words less often. Settings has export and import buttons, because clearing browser data would erase progress. A damaged import is refused and leaves current progress alone.

## 11. Build order

1. Project setup, with git and an ignore list covering clips and `.superpowers/`.
2. The owner sends videos. Write source files, research the dialect, write the reference files.
3. Run the voice trial.
4. Write unit 1's lesson files and cut clips.
5. Build the content script and the game with unit 1's question types.
6. Finish unit 1's art, boss and Anki decks.
7. The owner plays all of unit 1. Fix what they find.
8. Repeat for units 2 to 8, one at a time.

Steps 3, 5 and 6 can start before the videos arrive, with 5 and 6 using placeholder lessons that are clearly labelled and deleted afterwards.

**Unit 1 is done when:** all 7 lessons and the boss can be played start to finish; every word has a Southern source, and unchecked words are marked; everything in lessons 1 and 2 has Southern audio, and any later word without it is listed; the decks import into Anki; progress survives a restart and an export and import; and the build check passes.

## 12. Left to the builder

Libraries beyond React and Vite, code layout, exact XP numbers, review timing, how questions are chosen within the rules above, the exact file syntax for handwritten questions, and test tools. Prefer few dependencies. Marking, content checks and review scheduling need automated tests.
