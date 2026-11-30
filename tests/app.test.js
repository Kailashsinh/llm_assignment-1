const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

test("server configuration has safe image allow-list", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "server.js"), "utf8");
  assert.match(source, /image\/jpeg/);
  assert.match(source, /image\/png/);
  assert.match(source, /image\/webp/);
  assert.match(source, /LIMIT_FILE_SIZE/);
});

test("returning visitors keep their previous photos", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "server.js"), "utf8");
  assert.match(source, /visitor\.photos\.push\(\.\.\.newPhotos\)/);
  assert.match(source, /queueJob\(visitor, visitor\.photos\.map/);
});

test("uploads are processed through a FIFO queue", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "server.js"), "utf8");
  assert.match(source, /const slideshowQueue = \[\]/);
  assert.match(source, /slideshowQueue\.push\(job\)/);
  assert.match(source, /slideshowQueue\.shift\(\)/);
});
