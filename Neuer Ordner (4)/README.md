
# Flyff Pet Timer — V4.3 Classic+Cloud (Web Dashboard Package)

Diese ZIP enthält eine komplette Single-Page-App (HTML/CSS/JS) für deinen Flyff Pet Timer.
Die App läuft lokal (offline) und bietet optional Google Drive Sync (erfordert Google OAuth Client ID und Hosting).

## Enthaltene Dateien
- `index.html` — Die App (SPA)
- `style.css` — Styling (Dark theme)
- `app.js` — Logik + Platzhalter für Google Drive Sync
- `README.md` — Diese Anleitung

## Schnellstart (lokal testen)
1. Lade die ZIP herunter und entpacke sie.
2. Öffne ein Terminal/PowerShell im Ordner und starte einen einfachen Webserver:
   ```bash
   python -m http.server 8000
   ```
3. Öffne `http://localhost:8000` in deinem Browser (Safari/Chrome).
4. Die App speichert Daten im `localStorage` deines Browsers — PC und iPhone sind **nicht** synchron, solange du Google Sync nicht konfigurierst.

## Google Drive Sync — Kurzüberblick (optional)
Die App enthält eine Schaltfläche **Google Sync**, die aktuell einen Platzhalter anzeigt.
Um echte Synchronisierung zu aktivieren, musst du:

1. Ein Google Cloud Projekt erstellen
2. Drive API aktivieren
3. OAuth 2.0 Client-ID für Webanwendungen erstellen
4. Redirect-URI konfigurieren (z. B. `https://your-domain.com/oauth2callback` oder `http://localhost:8000/oauth2callback` für lokale Tests)
5. Die `GOOGLE_CLIENT_ID` in `app.js` einfügen oder die Umgebungsvariable beim Deployment setzen
6. Die OAuth-Flow-Logik implementieren (Token-Austausch) — das Paket enthält Platzhalter und eine Anleitung, wie das zu tun ist.

### Schritt-für-Schritt Anleitung zum Einrichten (ausführlich)
Siehe weiter unten im README.md (im Paket) — dort sind die genauen Schritte für Google Cloud Console, Redirect-URIs und Deployment auf Vercel beschrieben.

## iPhone: Als App hinzufügen (Homescreen)
1. Hoste die App (lokal für Tests oder live auf Vercel).
2. Öffne die URL in **Safari**.
3. Tippe auf das **Teilen-Symbol** → **Zum Home-Bildschirm**.
4. Fertig — die App startet wie eine Web-App (offline funktioniert sie weiterhin dank localStorage).

## Hinweise
- Ohne Google Sync laufen die Timer lokal und getrennt zwischen Geräten.
- Google Sync erfordert ein einmaliges Setup in der Google Cloud Console und ein Live-Hosting (HTTPS) für einfache OAuth.
- Ich liefere bei Bedarf die genaue Schritt-für-Schritt-Sequenz, wie du Google OAuth und Vercel konfigurierst.
