// Guarda os arquivos do app para abrir rápido e funcionar sem internet.
const CACHE = "chamaoparca-v4";
const ARQUIVOS = ["./", "index.html", "style.css", "config.js", "data.js", "dados.js", "app.js", "icon.svg", "parca.svg", "manifest.webmanifest"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Primeiro tenta a internet (para ver sempre a versão nova); sem internet, usa a cópia guardada.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).hostname.endsWith("supabase.co")) return; // dados do banco: sempre direto
  e.respondWith(
    // "no-store": ignora a cópia guardada pelo navegador (o GitHub manda guardar por 10 min)
    fetch(e.request, { cache: "no-store" })
      .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request))
  );
});
