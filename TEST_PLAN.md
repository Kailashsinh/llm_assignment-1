# Test Plan

## Automated checks

Run:

```bash
npm test
```

Expected: 3 passing tests covering the image allow-list, returning-visitor photo history, and FIFO slideshow queue.

## Manual acceptance test

| # | Test | Expected result |
|---|---|---|
| 1 | Create a visitor with a 1-character name | Rejected with a validation message |
| 2 | Create a visitor with a valid name | 8-character visitor code is generated |
| 3 | Upload JPG/PNG/WebP within limits | Upload succeeds and slideshow is queued |
| 4 | Upload an unsupported file such as PDF | Upload is rejected |
| 5 | Upload a file over the configured limit | Upload is rejected |
| 6 | Upload 2 photos | Both appear in the slideshow |
| 7 | Return with the same visitor code and upload another photo | Old + new photos are played |
| 8 | Submit uploads from two browsers close together | Jobs are processed FIFO; the second waits |
| 9 | Open `/display.html` on a TV/computer | Display receives uploads automatically via SSE |
| 10 | Uncheck public-display consent | Upload is blocked client-side |
| 11 | Enter an unknown visitor code | Lookup/upload is rejected |
| 12 | Refresh the display page during idle | It reconnects to the event stream |

## Security/privacy checks

- No API keys or passwords are stored in source.
- Only JPG, PNG, and WebP are accepted.
- Uploads are size-limited and count-limited.
- Visitor codes are random 8-character identifiers rather than email addresses or phone numbers.
- Consent is required before upload.
