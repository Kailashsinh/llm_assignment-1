# Architecture

## Stack

- **Node.js + Express** — small HTTP API and static web server.
- **Multer** — multipart file upload handling with file count and size limits.
- **Vanilla HTML/CSS/JavaScript** — no frontend build step, making the assignment easy to inspect and explain.
- **JSON file persistence** — simple local persistence for visitor records.
- **Server-Sent Events (SSE)** — pushes slideshow events from the server to the TV/computer display.

## Why this stack?

The application is intentionally small. Express gives a clear API boundary, Multer handles multipart uploads safely, and vanilla JavaScript keeps the client behavior visible without hiding logic behind a framework. SSE is sufficient because communication is primarily server → display.

## Data model

```text
Visitor
├── code: string (8-char random ID, primary key)
├── name: string
├── consentAt: ISO timestamp
└── photos: Photo[]
    ├── id: UUID
    ├── url: string
    ├── originalName: string
    └── uploadedAt: ISO timestamp
```

## Request flow

```text
┌──────────────┐      POST /api/visitors/:code/photos      ┌──────────────┐
│ Visitor Web  │ ─────────────────────────────────────────> │ Express API  │
│   Browser    │                                            │ + Multer     │
└──────────────┘                                            └──────┬───────┘
                                                                   │
                                                    validate/store │
                                                                   ▼
                                                           ┌──────────────┐
                                                           │ JSON + files │
                                                           │ persistence  │
                                                           └──────┬───────┘
                                                                  │
                                                           create FIFO job
                                                                  ▼
                                                           ┌──────────────┐
                                                           │ Slide Queue  │
                                                           └──────┬───────┘
                                                                  │ SSE
                                                                  ▼
                                                           ┌──────────────┐
                                                           │ TV / Display │
                                                           │  Browser     │
                                                           └──────────────┘
```

## Returning visitor

The visitor code is looked up before accepting an upload. The stored photo list is appended with the new files. The slideshow job receives the entire list, so previous and new photos are both displayed.

## Concurrency

The queue is an in-memory FIFO queue. Only one slideshow job is marked active at a time. New uploads are accepted while another slideshow is playing and wait in the queue.

For production, the queue should be moved to Redis/BullMQ or another durable job system so jobs survive server restarts.

## Privacy

- No email/phone is required.
- Visitor code is random.
- Consent is required in the UI.
- Only the supported image types are accepted.
- Production should add authentication, retention/deletion controls, access control, HTTPS, and object-storage lifecycle policies.
