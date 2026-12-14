# Command center

A personal daily checklist and notes app. It is a single static page (`index.html`) that reads and writes a private Google Sheet through a small Apps Script web app (`apps-script/Code.gs`).

No data lives in this repository. The script address and private key are entered once per device on the Setup tab and stored only on that device.

## Setup

1. In the data sheet, open Extensions > Apps Script, paste `apps-script/Code.gs`, and replace `CHANGE-ME` with a private key of 12 or more characters.
2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the address ending in `/exec`.
3. Open the app, go to Setup, and enter the address and the key.

## Sheet layout

- `Tasks`: id, date, kind, biz, title, detail, time, time24, done, doneAt, late, src, created
- `Notes`: id, date, type, biz, who, body, created
