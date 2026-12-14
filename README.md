# Gõ Phím Vui — Happy Typing

A browser typing game that helps children practise typing in Vietnamese and English on Windows and Mac, including Vietnamese diacritics. It works in Edge, Chrome, Safari and Firefox. Open `index.html` directly; it needs no install, server or internet connection.

Enter your name and age in whole years to start. Several children can share one computer, and each keeps their own lessons, stars and best scores:

- **⇄ Đổi người học · Change learner** on the home screen opens **Ai đang gõ? · Who's typing?**. Pick a name, or **Thêm người học · Add a learner**.
- When more than one learner is saved, the game opens on *Who's typing?*.
- Select your name on the home screen to edit your profile. **Xoá người học này · Delete this learner** at the bottom of that form removes the learner and their progress; it asks for a second click first.

Keyboard, sound and voice settings belong to the computer, so they are shared by all learners. Everything is kept in the browser's local storage. A profile saved by an earlier version becomes the first learner, with its progress.

## What's inside

- **Bài học · Lessons**: 18 lessons in three tracks.
  - Keyboard basics: home row, top row, bottom row, capitals.
  - English: words, sentences, apostrophes and accents (café, piñata).
  - Vietnamese: â ă ê ô ơ ư đ, each tone, everyday words, sentences, proverbs, and a mixed Vietnamese/English lesson that practises switching keyboards.

  Each line shows the keys to press next (for example `v i e e t j` in Telex), lights the key on a finger-coloured on-screen keyboard and names the finger to use. Lessons award 1–3 stars for accuracy and unlock in order.
- **Bong bóng chữ · Word balloons**: type the word on a balloon to pop it before it floats away. Choose Vietnamese, English or both, at three difficulty levels.
- **Thi tốc độ · Speed test**: type common words for 30 seconds, 1 minute or 2 minutes, then see words per minute and accuracy. Your best score is saved.
- **Cài bàn phím · Keyboard setup**: choose these settings:
  - Computer: Windows or Mac.
  - English keyboard: US, UK or US International.
  - Vietnamese typing: Telex, VNI, or the Windows *Vietnamese* layout.
  - Input method: the computer's own Vietnamese keyboard, or the game's built-in Telex/VNI, which needs nothing installed.

  The setup screen gives step-by-step instructions for adding the keyboard on each system and has a test box that tells you whether Vietnamese input is working.

Instructions are spoken in Vietnamese. The 🗣️ button repeats them, and 💬 and 🔔 turn the voice and sound effects off. Progress is saved in the browser (localStorage).

## How the checking works

The game compares the text in the typing box after Unicode normalisation. This supports system Telex and VNI keyboards, UniKey and EVKey, dead keys, and Option-key accents. English words must match the displayed spelling, including the exact accent position. Vietnamese words accept both tone placements in words such as *hòa* and *hoà*. Vietnamese letters that still need a mark are shown in amber while you type.

## Files

- `js/content.js`: lessons, word lists and every spoken instruction
- `js/vn.js`: Vietnamese comparison plus the Telex / VNI / Windows-layout engines used for key hints and the built-in input method
- `js/keyboard.js`: keyboard layouts, finger zones, on-screen keyboard, accent recipes
- `js/app.js`: screens and game logic
- `js/sound.js`: quiet Web Audio effects and voice playback

## Voices

The spoken lines are pre-recorded with Microsoft neural voices (Vietnamese: Hoài My; English: Sonia) into `assets/voice`. Any line without a recording falls back to the browser's own voice. After changing text in `content.js`, rerun the recorder (from the repository root):

```bash
python3 -m venv tools/.venv && tools/.venv/bin/pip install edge-tts
node typing/tools/make_voices.mjs
```
