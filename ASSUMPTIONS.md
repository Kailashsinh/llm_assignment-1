# Assumptions

1. **Returning visitor identity** — A visitor receives a random 8-character visitor code. They must keep it and provide it on a future visit. This avoids storing email addresses or phone numbers. A code identifies a visitor record, not a legal identity.

2. **Same visitor, same history** — A visitor code is the stable key for photo history. If the code is lost, the visitor is treated as a new visitor.

3. **Public display consent** — Uploading requires an explicit checkbox confirming the uploader has permission to display the photos publicly. The application does not perform face recognition or attempt to infer consent from image content.

4. **Photo types** — JPG/JPEG, PNG, and WebP are supported because they cover common camera/web formats. SVG and animated formats are intentionally excluded to reduce display and security complexity.

5. **File limits** — The default maximum is 10 MB per photo and 10 photos per upload. These values can be changed through environment variables.

6. **Multiple visitors at once** — Uploads are accepted and converted into FIFO slideshow jobs. A later visitor does not interrupt the current visitor's slideshow.

7. **Returning visitor slideshow** — On every successful upload, the visitor's complete stored photo history is queued, including the newly uploaded images. This directly satisfies the requirement that previous photos also play.

8. **Display device** — The smart TV is assumed to have a browser, or a connected computer can open the display page. No native TV application is required.

9. **Persistence** — JSON files and an uploads directory are used for this assignment to keep setup simple and transparent. A production deployment should use object storage and a database.

10. **Deletion/retention** — The assignment does not specify deletion. This prototype does not expose public deletion. In production, an authenticated deletion/retention workflow should be added.

11. **Slideshow timing** — The default duration is 5 seconds per image. The display uses server-sent events (SSE) for near-real-time start/end notifications.

12. **Authentication** — The visitor code is a lightweight identifier, not a security credential. The application is intended for a controlled visitor/display environment, not sensitive photo storage.
