# Road Report

A Progressive Web App (PWA) for reporting road faults such as potholes around Paisley. Users can take a photo, tag their location, pick a category and save the report, even when they're offline. Reports sync to a server when the connection comes back.

**Live app:** https://road-report-smoky.vercel.app/

Built for the Dynamic Web Technologies (COMP10013) module at the University of the West of Scotland.

<!-- Add a screenshot of the app here, e.g. ![Road Report screenshot](docs/screenshot.png) -->

## Features

- **Report road faults** with a category, description and timestamp
- **Camera:** take a photo of the fault with the rear camera and preview it before saving
- **Geolocation:** each report saves where it was made
- **Map view:** see all reports as pins on an OpenStreetMap map
- **Works offline:** reports are stored on the device in IndexedDB, and a service worker caches the app so it loads without a connection
- **Online/offline indicator** so the user always knows their connection status
- **Server sync:** unsynced reports upload to the server, either with the Sync button or automatically when the connection comes back
- **Full CRUD:** create, view, edit and delete reports
- **Installable:** can be added to a phone's home screen like a native app

## Tech stack

| Area | Technology |
|---|---|
| Front end | React + Vite |
| On-device storage | Dexie.js (IndexedDB) |
| Camera | react-webcam |
| Map | React Leaflet + OpenStreetMap |
| Offline support | Service worker + web app manifest |
| Server | Vercel serverless function (`/api/reports`) |
| Server storage | Upstash Redis |
| Hosting | Vercel |

## Device APIs used

- **Geolocation API:** records the location of each report
- **MediaDevices (camera) API:** captures photos of road faults
- **Network status (online/offline events):** detects the connection and triggers sync

## How it works

1. A report is created on the device and saved straight to IndexedDB using Dexie, so nothing is lost without a connection.
2. Each report has a `synced` flag. When the device is online, unsynced reports are sent to `/api/reports` as JSON.
3. The serverless function stores reports in Upstash Redis. To keep server storage small, photos stay on the device and the server only stores a `hasPhoto` flag.
4. The service worker caches the app files so the app opens offline.

## Running locally

**Requirements:** Node.js and npm

```bash
git clone https://github.com/lewisstewrt/road-report.git
cd road-report
npm install
npm run dev
```

Then open the local address Vite prints in the terminal.

To test the PWA and offline mode, use a production build:

```bash
npm run build
npm run preview
```

> The camera and geolocation need either `localhost` or HTTPS to work.

### Server sync locally

The sync feature needs the Upstash Redis environment variables, which are set in Vercel. Without them the app still works fully offline on the device, but syncing won't save to the server.

## Installing on a phone

1. Open the live app in your phone's browser.
2. **Android (Chrome):** tap the menu, then *Add to Home screen* / *Install app*.
3. **iPhone (Safari):** tap *Share*, then *Add to Home Screen*.

## Author

**Lewis Stewart**: [GitHub](https://github.com/lewisstewrt) · [LinkedIn](https://www.linkedin.com/in/lewis-stewart-270987351/)
