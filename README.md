# Foldwise

Turn a spreadsheet into a quiz you can take offline. Hide any column to practice recall, or pick two columns and quiz yourself in either direction. Foldwise keeps track of missed questions for each direction so you can focus the next round on them.

![The World capitals deck with a study table and a Start quiz button](docs/preview.png)

## Try it

Open `index.html` in a modern browser. No server, account or installation is required. The portable edition, `Foldwise.html`, includes the same app in one file. Open **How it works → Download project source** in that edition to recover the source archive.

1. Select **World capitals**. Click the eye next to **Capital** to hide that column. Click a covered cell to check your answer.
2. Choose **Start quiz**. Select a question column and an answer column. Use the swap button to reverse them.
3. Pick multiple choice or typed answers. Use the number keys to select a choice. Press Enter to check typed answers and advance after feedback.
4. Finish the round and select **Retry missed**. You can also reopen the same direction later and check **Only missed questions**.

When several rows have the same prompt, Foldwise accepts any matching answer. For example, asking for a country in Asia accepts both Japan and India from the sample table. Multiple choice offers only one valid answer. If there are no incorrect options, the question switches to typing. Matching ignores case and extra spaces but preserves punctuation and accents.

## Add a deck

Choose **New deck** to paste spreadsheet cells, import a UTF-8 file or enter rows manually. Try [the reading methods example](examples/reading.csv). The first row normally holds the column headings. Uncheck that option if your first row is data.

```csv
Term,Meaning
Skimming,Getting the main idea
Scanning,Finding a specific detail
```

- Use tabs, commas or semicolons as separators. Quote a field containing a separator or line break. Double a quote inside a quoted field.
- Use 2 to 8 different column names and 1 to 1,000 complete rows. A heading can have up to 50 characters, a cell up to 500 and an import up to 2 million characters.
- Select **Edit deck** to add, rename or remove columns and rows. Changing the table resets that deck’s quiz history and missed questions. Renaming only the deck keeps them.

## Privacy and portability

Foldwise makes no network requests. It saves decks, up to 50 completed scores per deck, and missed questions in browser storage when available. Incomplete rounds are discarded. If storage is unavailable or full, the app displays a warning.

On a phone, open **My decks** to reach **Backup & restore**. Download a JSON backup before moving the app, changing browsers, or clearing browser data. A backup contains your study data in plain text. Restoring it replaces the current collection after confirmation. Keep personal backups out of a public repository.

The three-dot menu exports one table as CSV. The exporter prefixes formula-like values with an apostrophe. Use JSON backup for exact values and scores.

## Development

The project uses plain JavaScript, HTML and CSS. The quiz engine is in `core.js`, the interface is in `app.js`, and the original vector illustrations are in `art.js`.

Run the unit tests with Node.js 22 or later and build both portable files with Python 3.10 or later. Neither command needs third-party packages.

```sh
node --test checks/core.test.cjs
python build.py
```

The build writes `dist/Foldwise.html` and `dist/Foldwise-source.zip`. It uses an explicit list of source files to exclude browser data, backups and local configuration. The GitHub Actions workflow runs the unit checks and uploads both outputs as a build artifact.

Optional browser tests use Playwright with a Chromium browser. With those available, run the following from the project root.

```sh
node checks/browser.cjs
node checks/browser.cjs dist/Foldwise.html
```

Set `BROWSER_CHANNEL=chrome` to use an installed Chrome. The tests run offline at phone and desktop widths. For changes, include a small synthetic example and a regression test where possible.

## License

[MIT](LICENSE).
