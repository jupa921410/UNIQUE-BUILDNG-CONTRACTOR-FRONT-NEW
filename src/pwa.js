// Installable web app ("Install app"): service worker + install prompt state.
// Import this module once, early (app entry), so the browser's
// `beforeinstallprompt` event is not missed before React mounts.
import { useSyncExternalStore } from 'react';

let deferredPrompt = null;
let installed = false;
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());

const isBrowser = typeof window !== 'undefined';

export function isStandalone() {
    if (!isBrowser) return false;
    return window.matchMedia?.('(display-mode: standalone)').matches
        || window.matchMedia?.('(display-mode: window-controls-overlay)').matches
        || window.navigator.standalone === true;
}

// iPhone / iPad Safari has no install prompt: the user adds it from the Share menu.
export function isIos() {
    if (!isBrowser) return false;
    const ua = window.navigator.userAgent || '';
    return /iphone|ipad|ipod/i.test(ua) || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
}

if (isBrowser) {
    window.addEventListener('beforeinstallprompt', (event) => {
        // Keep the event so our own "Install app" button can open the dialog.
        event.preventDefault();
        deferredPrompt = event;
        emit();
    });
    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        installed = true;
        emit();
    });
}

/** Registers the service worker once the page has loaded (never blocks rendering). */
export function registerServiceWorker(url = '/sw.js') {
    if (!isBrowser || !('serviceWorker' in navigator) || !window.isSecureContext) return;
    const register = () => navigator.serviceWorker.register(url).catch(() => { /* app still works without it */ });
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
}

/** Opens the browser's install dialog. Resolves to "accepted", "dismissed" or "unavailable". */
export async function promptInstall() {
    if (!deferredPrompt) return 'unavailable';
    const event = deferredPrompt;
    deferredPrompt = null;
    emit();
    event.prompt();
    const choice = await event.userChoice.catch(() => ({ outcome: 'dismissed' }));
    if (choice?.outcome === 'accepted') installed = true;
    emit();

    return choice?.outcome || 'dismissed';
}

let snapshot = null;
function getSnapshot() {
    const next = {
        canInstall: !!deferredPrompt && !installed,
        // Show iPhone instructions only in Safari tabs, not once it is on the home screen.
        showIosHint: isIos() && !isStandalone() && !installed,
        installed: installed || isStandalone(),
    };
    if (!snapshot || snapshot.canInstall !== next.canInstall || snapshot.showIosHint !== next.showIosHint || snapshot.installed !== next.installed) {
        snapshot = next;
    }

    return snapshot;
}
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const serverSnapshot = { canInstall: false, showIosHint: false, installed: false };

/** React state of the install option: { canInstall, showIosHint, installed }. */
export function useInstallPrompt() {
    return useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
}
