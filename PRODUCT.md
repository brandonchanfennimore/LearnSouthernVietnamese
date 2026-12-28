# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One player: the owner, an English speaker and complete beginner in Vietnamese. They play at home on a Mac, in a desktop browser, usually for 5 to 10 minutes. Phone sizes must still work but are not the main target.

Their job is to talk with their wife, who is Southern Vietnamese, and with her parents.

The wife is a second reader, not a player. She checks whether words, sentences and recordings sound right.

## Product Purpose

A game that teaches everyday Southern Vietnamese, because Duolingo teaches the Northern kind. Success six months in: the owner talks with their wife and her parents about everyday life. This is a picture of success, not a deadline.

## Positioning

- Saigon speech is the standard. A Northern word, sound or voice is never a correct answer.
- Two ways of speaking are taught side by side: casual with the wife (*anh* and *em*), respectful with her parents (*con*, *mẹ*, *cha*, *dạ*).
- Every word and sentence traces to a Southern source, and shows "not checked yet" until a native speaker confirms it.

## Operating Context

- Lessons are Markdown files in `content/`. A script builds the game and the Anki decks from the same files, so one correction fixes both.
- The owner starts the game locally with `npm start`. Progress is saved in the browser and can be exported.
- Unit 1 is finished and played through before unit 2 is built.

## Capabilities and Constraints

- Eight units are planned. Each has a teacher, who is also its boss. Unit 1 exists; its teacher is Cát-sét, a cassette radio.
- Each unit offers lessons, flashcards (the same cards as the Anki decks) and practice games.
- Practice games last about 1 to 2 minutes, to fit a 5 to 10 minute sitting.
- Lessons 1 and 2 never ask for typing. Typing starts with Telex in lesson 3.
- No accounts, server, hosting or phone app. No automatic pronunciation grading. No questions written by AI while playing.
- Free tools only, unless the owner agrees first. YouTube clips stay on this Mac, out of git, and are never published.
- React and Vite. No other runtime dependency without a reason.

## Brand Commitments

- Name: LearnSouthernVietnamese.
- The pixel-art Mekong world and its eight teachers are approved by the owner.
- Copy is plain, short and in sentence case, with no em dashes.

## Evidence on Hand

- `content/sources/` lists every video, with what was taken from it.
- `docs/lesson-plan-audit.md` compares the course with other courses.
- There are no testimonials, user numbers or learning results. None may be invented.

## Product Principles

1. Correct Southern Vietnamese comes before everything else.
2. The teacher teaches. Instruction and feedback come from the character, not from an anonymous panel.
3. The lesson is always easier to see than the world behind it.
4. Every activity uses words the player has already been taught.
5. Practice should feel like play, and still be about recalling the language.

## Accessibility & Inclusion

- A busy background behind a lesson is hard for the owner to read against. Keep scenes behind lessons calm and dim.
- Colour is never the only sign of right or wrong.
- Reduced motion is respected, and every activity works from the keyboard.
