# Foldwise

Turn a spreadsheet or a list of questions into flashcards, practice quizzes and timed exams. Study in either direction, hide answers in the table, and repeat the questions you missed. Everything runs in your browser, including grading and backups.

![The World capitals deck with a study table and a Start quiz button](docs/preview.png)

## Try it

Open `index.html` in a modern browser. No server, account or installation is required. The portable edition, `Foldwise-1.1.html`, includes the same app in one file. Open **How it works → Download project source** in that edition to recover the source archive.

1. Select **World capitals**. Click the eye next to **Capital** to hide that column. Click a covered cell to check your answer.
2. Choose **Start quiz**. Select a question column and an answer column. Use the swap button to reverse them.
3. Pick multiple choice or typed answers. Use the number keys to select a choice. Press Enter to check typed answers and advance after feedback.
4. Finish the round and select **Retry missed**. You can also reopen the same direction later and check **Only missed questions**.

When several rows have the same prompt, Foldwise accepts any matching answer. For example, asking for a country in Asia accepts both Japan and India from the sample table. Multiple choice offers only one valid answer. If there are no incorrect options, the question switches to typing. Matching ignores case and extra spaces but preserves punctuation and accents.

## Study for an exam

Open **My decks → English revision**. If you are upgrading an existing collection, open **Sample decks** to add it. This deck contains 30 questions with explanations. **Everyday Malayalam** offers 12 vocabulary pairs.

- **Flashcards** lets you reveal a card, put it back in the queue with **Again**, or mark it **Got it**. Finish the stack to quiz yourself on those cards. Flashcards do not change quiz scores.
- **Start quiz → Practice** gives immediate feedback. Turn on **Repeat missed questions until perfect** to repeat only the mistakes. Each completed round is recorded separately. The final review shows your first score and the number of rounds you needed.
- **Start quiz → Exam** lets you flag questions, go back, clear answers and review the question list before grading. Choose a time limit or **No limit**. A timed exam submits automatically when the timer expires, including when you return from a suspended tab. Blank answers count as missed.
- Choose **Study set** to work through 10 prompts at a time. Each set follows table order before shuffling. Duplicate prompts are grouped. The row search filters visible columns in the table only.
- Check your most recent score above the table. **Review** opens the missed questions in that direction, including unresolved mistakes from earlier rounds.

## Add a deck

Choose **New deck** to paste spreadsheet cells, import a UTF-8 file or enter rows manually. Try [the reading methods example](examples/reading.csv). The first row normally holds the column headings. Uncheck that option if your first row is data.

```csv
Term,Meaning
Skimming,Getting the main idea
Scanning,Finding a specific detail
```

- Use tabs, commas or semicolons as separators. Quote a field containing a separator or line break. Double a quote inside a quoted field.
- Use 2 to 8 different column names and 1 to 1,000 complete rows. A heading can have up to 50 characters, a cell up to 500 and an import up to 2 million characters.
- Select **Edit** to add, rename or remove columns and rows. Changing the table resets that deck’s quiz history and missed questions. Renaming only the deck keeps them.

To paste questions from notes, choose **New deck → Input format → Question :: Answer :: Explanation**. Keep one question per line. Explanations are optional.

```text
Which method finds a date in a timetable? :: Scanning :: Search for one detail.
What is the capital of Japan? :: Tokyo
```

In a spreadsheet, use a column named `Explanation`, `Note`, `Notes`, `Reason`, `Why` or `വിവരണം`. Foldwise shows the explanation on revealed cards, after practice answers and after exam submission. If you select the explanation as a question or answer column, it is treated as ordinary study data.

## Privacy and portability

Foldwise makes no network requests. It saves decks, up to 50 completed scores per deck, and missed questions in browser storage when available. Incomplete rounds are discarded. If storage is unavailable or full, the app displays a warning.

On a phone, open **My decks** to reach **Backup & restore**. Download a JSON backup before moving the app, changing browsers, or clearing browser data. A backup contains your study data in plain text. Restoring it replaces the current collection after confirmation. Keep personal backups out of a public repository.

Backups from the first release still work. When switching to the new portable file, download a backup from the old file first. Your browser may give each file its own storage. The light or dark theme is a separate browser preference.

The three-dot menu exports one table as CSV. The exporter prefixes formula-like values with an apostrophe. Use JSON backup for exact values and scores.

## Development

The project uses plain JavaScript, HTML and CSS. The quiz engine is in `core.js`, the interface and study sessions are in `app.js` and `study.js`, and the original vector illustrations are in `art.js`.

Run the unit tests with Node.js 22 or later and build both portable files with Python 3.10 or later. Neither command needs third-party packages.

```sh
node --test checks/core.test.cjs
python build.py
```

The build writes `dist/Foldwise-1.1.html` and `dist/Foldwise-1.1-source.zip`. It uses an explicit list of source files to exclude browser data, backups and local configuration. The GitHub Actions workflow runs the unit checks and uploads both outputs as a build artifact.

Optional browser tests use Playwright with a Chromium browser. With those available, run the following from the project root.

```sh
node checks/browser.cjs
node checks/study.cjs
node checks/browser.cjs dist/Foldwise-1.1.html
node checks/study.cjs dist/Foldwise-1.1.html
```

Set `BROWSER_CHANNEL=chrome` to use an installed Chrome. The tests run offline at phone and desktop widths. For changes, include a small synthetic example and a regression test where possible.

## Publish with GitHub Pages

Upload the contents of the extracted `foldwise` folder to the root of the repository. Keep `index.html` alongside all four JavaScript files and `style.css`. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. The source works directly as a static site. Download the portable file for use without a network connection.

See [Contributing](CONTRIBUTING.md) for testing and reporting suggestions.

## License

[MIT](LICENSE).
