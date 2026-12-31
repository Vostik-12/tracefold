const version = "tracefold-1",
  files = [
    "./",
    "index.html",
    "app.js",
    "style.css",
    "core.js",
    "icons.js",
    "logo.svg",
    "app.webmanifest",
    "192.png",
    "512.png",
  ];
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(version).then((c) => c.addAll(files))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("tracefold-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin === location.origin && e.request.method === "GET")
    e.respondWith(
      caches
        .open(version)
        .then((c) => c.match(e.request, { ignoreSearch: true }))
        .then((r) => r || fetch(e.request)),
    );
});
