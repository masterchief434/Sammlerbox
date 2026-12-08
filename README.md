# Sammlerbox

Mobile App (Android & iOS) zum Verwalten von Sammlungen, z. B. Bücher, Münzen oder Briefmarken.

## Funktionen
- Eigene Sammlungen (Kategorien) anlegen, umbenennen und löschen
- Einträge mit Titel, Autor/Hersteller, Jahr und Notizen
- Mehrere Fotos pro Eintrag (Kamera oder Galerie)
- Eigene Tags erstellen und zuweisen
- Suche und Filter nach Tags
- Alle Daten liegen lokal auf dem Gerät (SQLite), kein Account nötig

## Technik
React Native mit Expo (SDK 54), `expo-sqlite`, `expo-image-picker`, `expo-file-system`.

## Starten
```bash
npm install
npx expo install --fix   # gleicht Paketversionen mit Expo ab
npx expo start
```
Dann den QR-Code mit der App **Expo Go** (Android/iOS) scannen.

## Fürs Veröffentlichen bauen
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android   # bzw. ios
```
Für den App Store braucht man ein Apple-Developer-Konto, für den Play Store ein Google-Play-Konto.
Vorher in `app.json` die `bundleIdentifier` und das `package` auf eigene Werte ändern.

## Projektstruktur
```
App.js                      Navigation
src/db.js                   Datenbank (Kategorien, Einträge, Tags, Fotos)
src/photos.js               Fotos aufnehmen, speichern, löschen
src/ui.js, src/theme.js     gemeinsame UI-Bausteine und Farben
src/screens/                Sammlungen, Eintragsliste, Detail, Formular
```
