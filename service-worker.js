const CACHE_NAME = "edu-science-v1";

const BASE_URL = self.registration.scope;

const CORE_FILES = [
  BASE_URL,
  BASE_URL + "index.html",
  BASE_URL + "manifest.json",
  BASE_URL + "icon-192.png",
  BASE_URL + "icon-512.png"
];

// Instalimi dhe ruajtja e skedarëve kryesorë
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_FILES))
      .then(() => self.skipWaiting())
  );
});

// Aktivizimi dhe pastrimi i cache-ve të vjetra
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith("edu-science-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Menaxhimi i kërkesave dhe funksionimi offline
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Mos ndërhy te faqet jashtë EDU SCIENCE
  if (url.origin !== self.location.origin) return;

  // Për faqet HTML: fillimisht provo internetin
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => cache.put(request, copy));
          }

          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request);

          if (cachedPage) return cachedPage;

          return caches.match(BASE_URL);
        })
    );

    return;
  }

  // Për imazhet, CSS, JavaScript dhe skedarët e tjerë
  event.respondWith(
    caches.match(request).then(cachedResponse => {
      if (cachedResponse) return cachedResponse;

      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();

          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, copy));
        }

        return response;
      });
    })
  );
});
