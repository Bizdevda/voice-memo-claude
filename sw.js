// 서비스 워커: 공유 받기(Web Share Target) + 앱 껍데기 캐시
const APP_CACHE = "voice-memo-app-v1";
const SHARE_CACHE = "voice-memo-share";
const APP_FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== APP_CACHE && k !== SHARE_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // 1) 다른 앱에서 '공유'로 들어온 내용 받기
  if (event.request.method === "POST" && url.pathname.endsWith("/share-target")) {
    event.respondWith(handleShare(event.request));
    return;
  }

  // 2) 같은 출처 GET 요청: 네트워크 우선, 실패하면 캐시
  if (event.request.method === "GET" && url.origin === self.location.origin) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(APP_CACHE).then((c) => c.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match("./index.html")))
    );
  }
});

async function handleShare(request) {
  const form = await request.formData();
  const parts = [];
  const title = (form.get("title") || "").toString().trim();
  const text = (form.get("text") || "").toString().trim();
  const link = (form.get("url") || "").toString().trim();
  if (text) parts.push(text);
  if (link && !text.includes(link)) parts.push(link);

  // 텍스트 파일로 공유된 경우
  for (const file of form.getAll("files")) {
    if (file && typeof file.text === "function") {
      try {
        parts.push((await file.text()).trim());
      } catch (_) { /* 읽을 수 없는 파일은 건너뜀 */ }
    }
  }

  const payload = { title, text: parts.filter(Boolean).join("\n\n"), receivedAt: new Date().toISOString() };
  const cache = await caches.open(SHARE_CACHE);
  await cache.put("./shared-payload", new Response(JSON.stringify(payload), { headers: { "Content-Type": "application/json" } }));

  return Response.redirect(new URL("./?shared=1", self.registration.scope).href, 303);
}
