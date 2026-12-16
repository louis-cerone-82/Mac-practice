# Mac's Practice Quizzes

A small, free, static practice-quiz website for Mac (5th grade), hosted on
GitHub Pages. No frameworks, no build step, no external dependencies — just
HTML, CSS, and JavaScript files, so it works on a school Chromebook, tablet,
or phone.

- **Home page** (`index.html`) lists every quiz as a tappable card.
- **Quiz page** (`quiz.html?id=<quiz-id>` + `quiz.js`) runs one quiz:
  one question at a time, big tap targets, instant feedback with an
  explanation, then a results screen with the total score, a per-topic
  breakdown, and a review of missed questions.

## How a new quiz gets added

1. Create the quiz data file: `quizzes/<id>.json`
   (copy `quizzes/sample-1.json` as a template). Format:

   ```json
   {
     "id": "science-plants",
     "title": "Science — Plants",
     "subject": "Science",
     "questions": [
       {
         "question": "…",
         "choices": ["…", "…", "…", "…"],
         "answerIndex": 0,
         "topic": "Science — Plants",
         "explanation": "…"
       }
     ]
   }
   ```

   `answerIndex` is the 0-based index of the correct choice. Give every
   question a `topic` — topics drive the per-topic score breakdown.

2. Add one entry to the `quizzes` array in `quizzes.json`:

   ```json
   { "id": "science-plants", "subject": "Science", "title": "Science — Plants",
     "description": "…", "questionCount": 10 }
   ```

   The `id` must match the file name in `quizzes/`.

3. Commit/push (or upload) the two files. The new quiz appears on the home
   page within about a minute, at the same bookmarked address.

Typically Louis just sends Muse the study guide or a photo of Mac's notes
in chat, and Muse builds the quiz files and pushes them.

## One-time setup notes

### GitHub Pages

1. Create a free GitHub account and a **public** repository named
   `mac-practice` (GitHub Pages on the free plan requires a public repo).
2. Push/upload all the files in this folder to the repo, keeping the folder
   structure (`index.html`, `quiz.html`, `quiz.js`, `config.js`,
   `quizzes.json`, `quizzes/…`, `.nojekyll`).
3. In the repo: **Settings → Pages → Build and deployment → Source:
   Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
4. The site goes live at `https://<github-username>.github.io/mac-practice/`
   — that's the one address Mac bookmarks.
5. Before relying on it at school, have Mac open any `github.io` page on his
   school device — some school filters block `github.io`.

The empty `.nojekyll` file tells GitHub Pages to serve the files exactly
as-is (no Jekyll processing).

### Google Sheet progress tracking (optional)

Finished quizzes can report results (score, per-topic breakdown, missed
questions) to a Google Sheet only Louis can see:

1. Create a Google Sheet (e.g. "Mac Practice Results") under Louis's Google
   account.
2. In the Sheet: **Extensions → Apps Script**, paste in a short `doPost(e)`
   script that parses the JSON body and appends a row
   (date, quiz, score, per-topic summary, missed questions).
3. **Deploy → New deployment → Web app**, execute as "Me", access "Anyone".
   This step must be clicked by Louis, since the script runs under his
   Google account.
4. Copy the Web app URL and paste it as `resultsEndpoint` in `config.js`,
   then push that change. From then on, every finished quiz POSTs its
   results there automatically (fire-and-forget — the score screen never
   waits on it). Leave `resultsEndpoint` as `""` to disable reporting.
5. Louis can open the Sheet any time, or ask Muse "how's Mac doing?" and
   Muse reads it back through the Google Drive connection.
