AI Log

This file records how I used ChatGPT during development. I used it for generating code, debugging issues, reviewing implementation decisions, and writing tests. Some generated code needed changes after I tested it or reviewed how it worked with the rest of the application.

1. Initial project setup

I asked ChatGPT to create the initial Express application for the visitor photo slideshow, including the server, upload page, public slideshow, and basic routing.

It generated the initial project structure and server-side code using Express and Multer.

I used this as the starting point, then adjusted the files and routes to match the assignment requirements.

2. Visitor identification

I asked ChatGPT how to identify returning visitors without collecting email addresses or phone numbers.

It suggested browser storage, name matching, and generated visitor codes.

I initially considered using the visitor's name as an identifier, but realized that two people could have the same name.

Fix: Changed visitor identification to a randomly generated 8-character visitor code. The visitor's name is now only used as display information.

3. Multiple photo uploads

I asked ChatGPT to generate the Multer upload implementation with support for multiple images.

The initial code included file upload handling and basic validation.

During implementation, I added restrictions for JPEG, PNG, and WebP formats, along with file-size and maximum file-count limits.

Fix: Updated the upload middleware and error handling so unsupported files and uploads exceeding the configured limits are rejected.

4. Slideshow queue implementation

I asked ChatGPT how to handle multiple visitors uploading photos without interrupting the currently playing slideshow.

It suggested a FIFO queue and generated an initial implementation.

While reviewing the flow, I noticed that immediately updating the public slideshow after an upload could replace the active visitor's photos.

Fix: Moved slideshow sequencing to a server-side queue. New upload jobs now wait until the active slideshow finishes before being processed.

5. Public slideshow and visitor display

I asked ChatGPT to generate the frontend code for the public slideshow, including displaying visitor names and uploaded photos.

It generated the initial HTML, CSS, and JavaScript.

During integration, I adjusted the display logic to work with the backend queue instead of directly replacing the current slideshow whenever new photos arrived.

Fix: Connected the public display to the server-side slideshow state and added handling for display updates and reconnection.

6. Upload consent and validation

I asked ChatGPT to add a consent checkbox before photo uploads because uploaded images would be displayed publicly.

It generated the checkbox and frontend validation code.

During review, I made sure that consent was not treated as optional and that the upload request could not proceed without confirmation.

Fix: Added the required consent validation to the upload flow and documented the uploader's responsibility to have permission to display the selected photos.

7. Testing and debugging

I asked ChatGPT to suggest test cases for the application and identify possible edge cases.

It suggested testing invalid file types, oversized images, maximum file counts, returning visitors, multiple simultaneous uploads, and slideshow queue behavior.

I used these suggestions to prepare automated source-level checks and manual acceptance tests.

Fix: Added checks for upload validation and visitor identification, and tested the queue behavior to make sure a new upload does not interrupt the active slideshow.

8. Reviewing generated code

After integrating the generated code, I reviewed the implementation instead of assuming everything was correct.

I checked the visitor identification logic, upload validation, queue processing, and frontend/backend communication.

I also corrected inconsistencies that appeared during integration and removed unnecessary code where it was no longer needed.

Fix: Updated the implementation to use the visitor code consistently, kept slideshow sequencing on the server, and made sure the frontend followed the backend's queue state.

9. Final review

I asked ChatGPT to review the overall project and suggest any limitations that should be documented.

It pointed out that the current implementation is suitable for an assignment but would need improvements before production use, including more reliable persistent storage, authentication, photo retention controls, and a durable background queue.

I reviewed the final implementation against the assignment requirements and updated the README with setup instructions, application behavior, testing information, and known limitations.

The final code includes AI-generated starting points, but I reviewed and modified the implementation during development rather than treating the generated output as automatically correct.
