// OneSignal's web push service worker. It has to sit at the site root and be served from our own origin, which is
// why this file exists; everything it does is in OneSignal's own SDK. Only the hosted copy of the clone uses it
// (push is off on 127.0.0.1) — see onesignal.js and DESIGN.md "Phone push".
importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');
