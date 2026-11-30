# Visitor Photo Slideshow

A small full-stack web application for a visitor photo wall. A visitor creates a visitor code, uploads photos with public-display consent, and the photos are placed into a FIFO slideshow queue. When the same visitor returns with their code, their previous photos are included automatically.

This implementation follows the provided Assignment 1 requirements. The assignment requires a public GitHub repository, documentation of assumptions, an AI interaction log with mistakes/fixes, architecture, tests, `.env.example`, and meaningful commit history.

## Features

- Visitor name + generated 8-character visitor code
- Returning visitors identified by their code
- JPG/JPEG, PNG and WebP validation
- 10 MB default maximum per photo
- 10 photos default maximum per upload
- Explicit public-display consent
- FIFO queue for multiple visitors uploading close together
- Smart-TV/computer display page with automatic slideshow updates
- Returning visitors replay their complete photo history
- No API keys or secrets required

## Tech stack

Node.js, Express, Multer, vanilla HTML/CSS/JavaScript, JSON persistence, Server-Sent Events.

## Requirements

- Node.js 18+
- npm

## Setup

```bash
npm install
```

Optional:

```bash
copy .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

Run:

```bash
npm start
```

Open:

- Visitor upload page: `http://localhost:3000`
- TV/computer display: `http://localhost:3000/display.html`

For a real smart TV, open the display URL in its browser. Keep the display page open.

## Configuration

`.env.example` contains:

```text
PORT=3000
SLIDE_DURATION_SECONDS=5
MAX_FILE_SIZE_MB=10
MAX_FILES_PER_UPLOAD=10
```

Do not put secrets in `.env` or commit them.

## How returning visits work

1. A new visitor enters their name.
2. The server generates a random 8-character visitor code.
3. The visitor saves the code.
4. On a future visit, the visitor enters that code.
5. New photos are appended to that visitor's stored photo list.
6. The slideshow job receives the full list, so old + new photos play.

## Privacy model

The visitor must explicitly confirm that they have permission to display the selected photos publicly. The app does not ask for phone numbers or email addresses. Visitor codes are identifiers, not passwords.

This is an assignment prototype. A production system should add authentication, HTTPS, access controls, retention/deletion, durable object storage, and a durable job queue.

## Testing

Run:

```bash
npm test
```

See [TEST_PLAN.md](TEST_PLAN.md) for the manual acceptance plan.

## Documentation

- [ASSUMPTIONS.md](ASSUMPTIONS.md) — requirement gaps and decisions
- [AI_LOG.md](AI_LOG.md) — AI prompts, mistakes and fixes
- [ARCHITECTURE.md](ARCHITECTURE.md) — stack, data model and architecture diagram
- [TEST_PLAN.md](TEST_PLAN.md) — tests and expected results

## Deployment

No deployed link is included in this package. The assignment allows a deployed link "if available". For deployment, use a host that supports a persistent Node.js process and writable/durable storage, or replace the local JSON/filesystem storage with a database/object-storage service.

## Important GitHub submission note

The assignment specifically asks for **regular, meaningful commits**, not one final commit. This project is packaged with a local Git history containing staged development commits. When submitting, push the repository including its `.git` history:

```bash
git remote add origin <YOUR_PUBLIC_REPOSITORY_URL>
git push -u origin main
```

Do not upload `node_modules/` or `.env`.
