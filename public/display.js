const idle = document.querySelector("#idle");
const slideshow = document.querySelector("#slideshow");
const image = document.querySelector("#slideImage");
const visitorName = document.querySelector("#visitorName");
const counter = document.querySelector("#slideCounter");
const queueBadge = document.querySelector("#queueBadge");

let slideTimer = null;
let endTimer = null;

function updateQueue(length) {
  queueBadge.textContent = `Queue: ${length}`;
}

function runSlideshow(job) {
  clearTimeout(slideTimer);
  clearTimeout(endTimer);

  if (!job.photos?.length) return;

  idle.classList.add("hidden");
  slideshow.classList.remove("hidden");
  visitorName.textContent = job.visitorName;

  let index = 0;
  const duration = Math.max(2, Number(job.durationSeconds || 5)) * 1000;

  const showSlide = () => {
    image.src = job.photos[index];
    counter.textContent = `${index + 1} / ${job.photos.length}`;
    index = (index + 1) % job.photos.length;
    slideTimer = setTimeout(showSlide, duration);
  };

  showSlide();

  // Server broadcasts the end event; this is a client-side fallback.
  endTimer = setTimeout(() => {
    clearTimeout(slideTimer);
    slideshow.classList.add("hidden");
    idle.classList.remove("hidden");
  }, job.photos.length * duration + 1000);
}

const events = new EventSource("/api/display/events");

events.addEventListener("connected", (event) => {
  const data = JSON.parse(event.data);
  updateQueue(data.queueLength);
});

events.addEventListener("queue-updated", (event) => {
  updateQueue(JSON.parse(event.data).length);
});

events.addEventListener("slideshow-start", (event) => {
  runSlideshow(JSON.parse(event.data));
});

events.addEventListener("slideshow-end", () => {
  clearTimeout(slideTimer);
  clearTimeout(endTimer);
  slideshow.classList.add("hidden");
  idle.classList.remove("hidden");
});
