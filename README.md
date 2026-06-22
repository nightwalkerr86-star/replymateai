# ReplyMate AI

ReplyMate AI is a Telegram bot for business chat. It translates between English, Chinese, and Khmer, reads text from screenshots, and suggests short natural replies.

## What It Does

- `/start` shows the welcome message
- Any text message gets translated and receives 3 reply ideas
- `/translate` translates only
- `/reply` creates reply ideas only
- `/sales` creates sales and negotiation replies
- Images/screenshots are read with Google Vision OCR
- Users are limited to 30 requests per day in memory
- Railway uses webhook mode
- Local computer uses polling mode

## Files To Upload To GitHub

Upload this `replymate-ai` folder after cleaning. It should contain only:

```text
src/
.env.example
.gitignore
README.md
package.json
package-lock.json
railway.json
```

Do not upload:

```text
.env
node_modules/
google-credentials.json
```

`.env` contains your secret keys. `node_modules` is very large and Railway will install it automatically.

## Environment Variables

Copy `.env.example` to `.env` on your computer, then fill in the real values:

```env
BOT_TOKEN=
OPENAI_API_KEY=
GOOGLE_PROJECT_ID=
GOOGLE_APPLICATION_CREDENTIALS=
GOOGLE_CREDENTIALS_JSON=
WEBHOOK_URL=
WEBHOOK_PATH=/telegram/webhook
PORT=3000
OPENAI_MODEL=gpt-4o-mini
RATE_LIMIT_PER_DAY=30
```

For your computer, use `GOOGLE_APPLICATION_CREDENTIALS` with the file path to your Google JSON key.

For Railway, use `GOOGLE_CREDENTIALS_JSON` and paste the full Google JSON key as a secret variable. Do not upload `.env` or the Google JSON file.

## Run Locally

```bash
npm install
npm start
```

Leave `WEBHOOK_URL` empty when running on your own computer. The bot will use polling.

## Deploy On Railway

1. Upload this clean folder to GitHub.
2. Create a new Railway project from the GitHub repo.
3. Add the variables from `.env.example` in Railway Variables.
4. Set `WEBHOOK_URL` to your Railway app URL, for example:

```env
WEBHOOK_URL=https://your-app.up.railway.app
```

5. Deploy. Railway will run `npm start`.

## Important Security Note

If you already pasted your Telegram token or OpenAI API key anywhere public, revoke it and create a new one before deploying.
