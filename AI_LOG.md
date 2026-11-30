# AI Log

This log records representative AI interactions used while building the assignment. It is intentionally written as a development record rather than claiming that AI output was accepted without review.

## 1. Initial architecture prompt

**Prompt:**  
"Design a small visitor photo slideshow application. It needs visitor names, photo uploads, returning visitors, public display, privacy/consent, validation, and multiple simultaneous uploads. Keep the stack simple enough for a student to explain."

**Result / decision:**  
AI proposed Express + Multer + a simple persistent store + browser display. I selected this direction because the assignment values explainability.

## 2. Returning visitor identification

**Prompt:**  
"Give me privacy-friendly ways to identify a returning visitor without requiring email or phone."

**Result / decision:**  
The options included browser local storage, a generated visitor code, and name matching. I chose a generated visitor code because it works across devices and avoids duplicate-name ambiguity.

## 3. Slideshow concurrency

**Prompt:**  
"How should multiple visitors upload at the same time without one slideshow interrupting another?"

**Result / decision:**  
The AI suggested a FIFO queue. The implementation stores completed upload jobs and processes one at a time.

## 4. AI mistake — using name as identity

**AI output:**  
An early design used the visitor's name as the database key.

**Why it was wrong:**  
Two people can have the same name, and names are not a reliable unique identifier.

**Fix:**  
Replaced name-based identity with a random 8-character visitor code. The name is display metadata only.

## 5. AI mistake — interrupting the active slideshow

**AI output:**  
An early client design immediately replaced the current slideshow whenever a new upload arrived.

**Why it was wrong:**  
It failed the concurrency requirement because a later visitor could interrupt an earlier visitor's display.

**Fix:**  
Moved sequencing to a server-side FIFO queue. New uploads wait for the current job to finish.

## 6. Upload validation

**Prompt:**  
"Validate photo uploads for MIME type, extension, file size and maximum file count."

**Result / decision:**  
Implemented an allow-list for JPEG, PNG and WebP, plus Multer file-size and file-count limits.

## 7. Public-display privacy

**Prompt:**  
"How should a public slideshow handle photo consent?"

**Result / decision:**  
Added an explicit consent checkbox before upload and documented that the application assumes the uploader has permission to display the selected photos.

## 8. AI review / test planning

**Prompt:**  
"Create tests for a visitor upload slideshow with returning history and concurrent uploads."

**Result / decision:**  
Added automated source-level checks plus a manual acceptance plan covering unsupported files, size limits, returning history, queue behavior and display reconnects.

## 9. Final human review

I reviewed the generated implementation against every assignment requirement, then added explicit documentation for assumptions, privacy, validation, queue behavior, tests, and AI mistakes. The application is not presented as production-grade; the architecture document identifies where durable storage, authentication, retention controls and a production queue would be needed.
