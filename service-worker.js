
const CACHE_NAME = "edu-science-v3";
const BASE_URL = self.registration.scope;

// Faqet HTML që do të ruhen paraprakisht
const HTML_PAGES = [
  "index.html",
  "fizike.html",
  "matematike.html",

  "klasa-6.html",
  "klasa-7.html",
  "klasa-8.html",
  "klasa-9.html",
  "klasa-10.html",
  "klasa-11.html",
  "klasa-12.html",

  "matematike-klasa-6.html",
  "matematike-klasa-7.html",
  "matematike-klasa-8.html",
  "matematike-klasa-9.html",
  "matematike-klasa-10.html",
  "matematike-klasa-11.html",
  "matematike-klasa-12.html",

  "a-e-percon-uji-elektricitetin-klasa-6.html",
  "a-percojne-njesoj-elektricitetin-metalet-e-ndryshme-klasa-6.html",
  "aparati-fotografik-dhe-syri.html",
  "burimet-kimike-te-energjise.html",
  "cilat-lende-e-percojne-elektricitetin-klasa-6.html",
  "dendesia-e-lengjeve-dhe-gazeve.html",
  "dhoma-e-erret.html",
  "dita-dhe-nata.html",
  "drita-dhe-perhapja-e-saj.html",
  "dritat-me-ngjyre.html",
  "eklipset.html",
  "energjia-e-cliruar-nga-lendet-djegese.html",
  "energjia-kinetike.html",
  "energjia-ndryshon-forme.html",
  "energjia-termike.html",
  "formimi-i-hijes-dhe-i-shembellimeve.html",
  "furnizimi-me-karburant-i-banesave.html",
  "lenda-dhe-drita.html",
  "lendet-e-pershtatshme-per-pajisje-elektrike-klasa-6.html",
  "levat-forca-dhe-puna.html",
  "levizja-e-planeteve.html",
  "ligji-i-ruajtjes-se-energjise.html",
  "makinerite-hidraulike.html",
  "momentet-dhe-baraspesha.html",
  "momenti.html",
  "ndertimi-i-nje-periskopi.html",
  "ndertimi-i-periskopit-klasa-6.html",
  "ngjyra-ndryshon.html",
  "pasqyrimi-i-drites-klasa-6.html",
  "pasqyrimi-i-drites.html",
  "pasqyrimi-i-plote-i-brendshem.html",
  "percimi-i-energjise-veprimtari-praktike.html",
  "percimi-i-energjise.html",
  "perdorimi-i-energjise.html",
  "perthyerja-e-drites-klasa-6.html",
  "perthyerja-e-drites.html",
  "projekti-materialet-dhe-elektriciteti-klasa-6.html",
  "qielli-i-yjezuar.html",
  "rendimenti.html",
  "rrezet-lazer.html",
  "rrotullimi-dhe-orbitat-e-planeteve.html",
  "shkembimi-i-energjise-termike.html",
  "shtypja-mbi-siperfaqe.html",
  "shtypja-ne-gaze.html",
  "shtypja-ne-lengje.html",
  "simbolet-e-qarkut-elektrik-klasa-6.html",
  "smart-home.html",
  "spektri-i-drites-se-bardhe.html",
  "studimi-i-shtypjes-ne-lengje.html",
  "ushtrime-energjia.html",
  "ushtrime-levat-momenti-baraspesha.html",
  "ushtrime-optika-niveli-baze-mesatar.html",
  "ushtrime-optika-niveli-mesatar-avancuar.html",
  "ushtrime-shtypja-mbi-siperfaqe.html",
  "ushtrime-shtypja-ne-lengje-makinerite-hidraulike.html",
  "ushtrime.html",
  "veprimtari-praktike-ndertimi-i-periskopit.html",
  "veprimtari-praktike-ngjyra-ndryshon.html",
  "veprimtari-praktike-shembellimi-ne-pasqyren-e-rrafshte.html",
  "veprimtari-praktike-shtypja-e-gazit-vellimi.html",
  "veprimtari-praktike-studimi-i-dendesise.html",
  "vizite-ne-nje-servis-makinash.html",
  "vizite-ne-servis-makinash-sistemet-dhe-presioni.html",
  "ylberi-ne-laborator.html"
];

// Skedarët kryesorë të aplikacionit
const CORE_FILES = [
  "",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "hero-laborator.jpg",
  "karte-fizike.jpg",
  "karte-kuize.jpg",
  "karte-matematike.jpg",
  "karte-materiale.jpg",
  "aktiviteti-energjise.jpg",
  "smart-home.PNG",
  "klasa-9-hero.webp",
  "klasa-9-hero%202.webp",
  "kalkulator.js"
];

// Instalimi dhe ruajtja paraprake
self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      const files = [
        ...HTML_PAGES,
        ...CORE_FILES
      ];

      await Promise.all(
        files.map(async file => {
          const url = new URL(file, BASE_URL).href;

          try {
            await cache.add(url);
          } catch (error) {
            console.warn(
              "Skedari nuk u ruajt:",
              url,
              error
            );
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

// Aktivizimi dhe pastrimi i versioneve të vjetra
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key =>
              key.startsWith("edu-science-") &&
              key !== CACHE_NAME
            )
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Kërkesat dhe funksionimi offline
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Faqet HTML
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);

            await cache.put(
              request,
              response.clone()
            );
          }

          return response;
        } catch (error) {
          const cachedPage = await caches.match(request);

          if (cachedPage) return cachedPage;

          const homePage = await caches.match(BASE_URL);

          if (homePage) return homePage;

          return new Response(
            "Je pa internet. Provo përsëri kur të kesh lidhje.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8"
              }
            }
          );
        }
      })()
    );

    return;
  }

  // Imazhe, JavaScript dhe skedarë të tjerë
  event.respondWith(
    (async () => {
      const cached = await caches.match(request);

      if (cached) return cached;

      try {
        const response = await fetch(request);

        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);

          await cache.put(
            request,
            response.clone()
          );
        }

        return response;
      } catch (error) {
        return new Response("", { status: 503 });
      }
    })()
  );
});
