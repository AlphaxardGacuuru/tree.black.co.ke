/// <reference lib="webworker" />
import { cleanupOutdatedCaches, precacheAndRoute } from "workbox-precaching"
import { registerRoute } from "workbox-routing"
import { CacheFirst, NetworkFirst } from "workbox-strategies"
import { ExpirationPlugin } from "workbox-expiration"

declare const self: ServiceWorkerGlobalScope

// ─── Precache Vite build assets ───────────────────────────────────────────────
// The build manifest is injected here by vite-plugin-pwa at build time.
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// Wait for the "Refresh" click on the new version toast in app.tsx instead of
// activating immediately, so a deploy doesn't disrupt an open session.
self.addEventListener("message", (event) => {
	if (event.data?.type === "SKIP_WAITING") {
		self.skipWaiting()
	}
})

// Drops the caches of the hand-written service worker this one replaced
// ("tree-black-v1"), and cached pages, which link the previous build's assets
// that this version's precache no longer holds.
self.addEventListener("activate", (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys
						.filter((key) => key.startsWith("tree-black-") || key === "navigation")
						.map((key) => caches.delete(key))
				)
			)
			.then(() => self.clients.claim())
	)
})

// ─── Caching strategies ───────────────────────────────────────────────────────
// API, XHR and Inertia visits match no route, so they always go to the network.

// Favicons and PWA icons: cache-first, valid for 30 days.
registerRoute(
	({ url }) =>
		url.origin === self.location.origin &&
		/\.(png|ico|svg)$/.test(url.pathname),
	new CacheFirst({
		cacheName: "static-icons",
		plugins: [
			new ExpirationPlugin({
				maxEntries: 20,
				maxAgeSeconds: 30 * 24 * 60 * 60,
			}),
		],
	})
)

// Web app manifest: network-first, so a rename or new icon shows up on the
// next visit.
registerRoute(
	({ url }) =>
		url.origin === self.location.origin &&
		url.pathname.endsWith(".webmanifest"),
	new NetworkFirst({ cacheName: "webmanifest" })
)

// ─── Web push notifications ───────────────────────────────────────────────────

type PushPayload = {
	title?: string
	body?: string
	icon?: string
	badge?: string
	tag?: string
	data?: { url?: string }
}

// Every push must show a notification: Safari cancels the subscription of a
// site whose pushes show nothing, and Chrome shows its own "updated in the
// background" message instead. So a push with no data, or data that isn't
// JSON, still shows something.
function readPayload(data: PushMessageData | null): PushPayload {
	if (!data) {
		return {}
	}

	try {
		return data.json() as PushPayload
	} catch {
		return { body: data.text() }
	}
}

self.addEventListener("push", (event) => {
	const payload = readPayload(event.data)

	event.waitUntil(
		self.registration.showNotification(payload.title ?? "Black Tree", {
			body: payload.body,
			icon: payload.icon ?? "/android-chrome-192x192.png",
			badge: payload.badge ?? "/android-chrome-192x192.png",
			tag: payload.tag,
			data: payload.data,
		})
	)
})

// Opens the notification's url, or focuses a tab already showing it.
function openTargetUrl(url: string) {
	const target = new URL(url, self.location.origin)

	return self.clients
		.matchAll({ type: "window", includeUncontrolled: true })
		.then((clients) => {
			const existing = clients.find(
				(client) => new URL(client.url).pathname === target.pathname
			)

			if (existing) {
				return existing.focus()
			}

			return self.clients.openWindow(target.href)
		})
}

self.addEventListener("notificationclick", (event) => {
	event.notification.close()

	const url = (event.notification.data as PushPayload["data"])?.url

	if (!url) {
		return
	}

	event.waitUntil(openTargetUrl(url))
})

// ─── Offline page ─────────────────────────────────────────────────────────────
// Shown instead of the browser's own error page when a page can't be loaded
// and has no cached copy (never visited, or expired). public/offline.html
// inlines its icon, so it needs no other request while offline.
const OFFLINE_URL = "/offline.html"

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches
			.open("offline")
			.then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
	)
})

// ─── Page navigations ─────────────────────────────────────────────────────────
// Each page is rendered by Inertia on the server, so pages are cached per URL
// and kept for a month so a visited page still opens while offline. After the
// phone has been idle the first request often stalls instead of failing,
// which left a blank screen until a reload, so the cached page is used
// whenever the network hasn't answered within 3 seconds.
registerRoute(
	({ request }) => request.mode === "navigate",
	new NetworkFirst({
		cacheName: "navigation",
		networkTimeoutSeconds: 3,
		plugins: [
			new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: 30 * 24 * 60 * 60 }),
			{ handlerDidError: () => caches.match(OFFLINE_URL) },
		],
	})
)
