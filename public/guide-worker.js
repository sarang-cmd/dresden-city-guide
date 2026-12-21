// Optional for hosted copies. Artwork, fonts and map data live locally; photos load from Wikimedia Commons.
const name = "dresden-guide-v2";
const root = new URL("./", self.location.href).href;
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      await cache.add(root);
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  url.search = "";
  if (
    request.mode !== "navigate" ||
    ![root, root + "index.html"].includes(url.href)
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(name);
      try {
        const response = await fetch(request);
        if (response.ok) {
          await cache.put(root, response.clone()).catch(() => {});
          return response;
        }
        return (await cache.match(root)) || response;
      } catch {
        return cache.match(root);
      }
    })(),
  );
});
