# Course notes

Everything the game teaches comes from these files.

- [playlists.md](playlists.md): every video we were given and what we did with it.
- `sources/`: one file for each video or site, with notes in our own words.
- `reference/`: what the sources say, sorted by topic.
  - [sounds](reference/sounds.md), [tones](reference/tones.md), [merged sounds](reference/merged-sounds.md), [voice features](reference/voice-features.md)
  - [who to call what](reference/who-to-call-what.md), [endings](reference/endings.md), [grammar](reference/grammar.md)
  - [southern and northern words](reference/southern-vs-northern.md), [Telex](reference/telex.md)
- `lessons/`: the lessons. The game is built from them.
- `clips.csv`: which seconds of which video become a recording.
- `review/`: built lists of words a native speaker has not checked yet.

## Rules

- Saigon speech is the standard. Mekong differences go under "You may also hear".
- A word needs at least one Southern source. Her family's corrections win over every source.
- `approved: yes` in a source file means the owner has agreed to download that video.
- No transcripts, only notes in our own words.
- An id never changes, because saved progress uses it. The number in a lesson id is not its place: `order` is.
- A lesson with no new words asks about earlier ones.
- The teacher talks in the cards, as "I". `hello` and `bye` in the settings are his first and last words. He may only use Vietnamese that has a source, and he never claims to have family or a voice of his own: his tapes are the recordings.
- `### [words]` between two cards puts the next group of new words there. Without it, the words come after all the cards.
- In a lesson card, `- [tone] **má** go up` draws the tone of the first bold word, and `- [mouth] **ư** ...` draws the lips. A Play button appears when the last bold word has a recording.

## Adding a resource

1. Write a file in `sources/`.
2. Add what is new to the files in `reference/`, with the source name.
3. Add or change words in `lessons/`.
4. Run `npm run content`. It lists anything that breaks a rule.
