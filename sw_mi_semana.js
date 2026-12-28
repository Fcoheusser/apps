// Mi Semana: permite abrir la agenda sin internet.
// Solo controla mi_semana.html (no toca las otras apps de la carpeta).
// La agenda se pide siempre primero a internet, para recibir las mejoras;
// si no hay conexión, se abre la última copia guardada.
const CACHE = 'mi-semana-v1';
const ARCHIVOS = [
  './mi_semana.html',
  './mi_semana.webmanifest',
  './iconos/mi_semana_192.png',
  './iconos/mi_semana_512.png',
  './iconos/mi_semana_apple.png'
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys()
      .then(ks=>Promise.all(ks.filter(k=>k.startsWith('mi-semana-') && k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method!=='GET') return;                       // lo que se sube a la nube no pasa por aquí
  const url = new URL(req.url);
  if(url.origin!==self.location.origin) return;        // la nube y las fuentes van directo
  e.respondWith(
    fetch(req).then(res=>{
      if(res.ok){ const copia = res.clone(); caches.open(CACHE).then(c=>c.put(req, copia)); }
      return res;
    }).catch(()=>caches.match(req, {ignoreSearch:true}))
  );
});
