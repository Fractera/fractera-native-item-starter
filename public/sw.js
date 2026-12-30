// The site of a native element keeps no copy of itself in a browser. A browser that remembers the worker of an earlier version takes this
// file in its place, forgets the worker and its copies, and from then on always reads the site itself.
self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names.map((n) => caches.delete(n)))).then(() => self.registration.unregister()))
})
