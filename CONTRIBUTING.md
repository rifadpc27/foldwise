# Contributing to Foldwise

A useful report includes a small example and the exact steps that gave an unexpected result. Replace private notes and student details with made-up data. Include the browser, screen width and whether you used the portable file or a hosted copy.

## Work locally

1. Open `index.html` directly in a current browser.
2. Keep the app usable without a connection. Bundle any new files through the explicit list in `build.py`.
3. For changes to question grouping, scoring or backups, add a test in `checks/core.test.cjs`. The version 1 backup format must still load.
4. Run `node --test checks/core.test.cjs` and `python build.py`. The build creates a source archive and a portable HTML file.
5. For interface changes, test a phone width and a desktop width. With Playwright and Chromium available, run both browser scripts listed in the README.

## Things to check

- Keyboard users can start and finish a round and dismiss a dialog.
- Hidden columns stay hidden while searching for rows.
- Answer feedback stays hidden during exams. A time limit ends an exam exactly once.
- A cancelled restore leaves existing decks alone.
- Sample questions have one clear answer. Verify spelling, accents and explanations.

Explain how to reproduce the change and which checks you ran in your pull request. Keep personal backups and generated files out of the commit.
