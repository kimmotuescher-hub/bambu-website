# Bambu – Landingpage & Download-Seite

Statische Website für Bambu (v1.1.0), ohne Build-Schritt, komplett lokal (DE / EN umschaltbar).

## Öffnen
`index.html` im Browser öffnen – oder lokal mit einem Server starten:
```powershell
npx serve .
```
(Über HTTP/HTTPS funktioniert auch die automatische Prüfung, ob die Download-Datei vorhanden ist.)

## Was neu ist
- **Original-3D-Modell**: 1:1-Portierung des Three.js-Panda-Rigs aus `C:\Bambu\index.html` – mit denselben Pixel-Texturen, Posen, Emotes und allen 9 Tieren (Bambu, Truffel, Berta, Wölkli, Gerda, Fidel, Minka, Pilzli, Axel). Zwei interaktive 3D-Bühnen (Hero + Tier-Auswahl): Klick = Streicheln, Ziehen = Drehen, Dock-Buttons = Tanzen/Füttern/Schlafen.
- **DE + EN**: Umschalter im Header, Auswahl wird lokal im Browser gespeichert (`localStorage`), `<html lang>` und Meta-Tags passen sich an.
- **Rechtliches (Schweiz)**: `impressum.html` mit klar markierten Platzhaltern für Name/Firma, ladungsfähige Adresse (kein Postfach) und E-Mail; `datenschutz.html` mit sachlichen technischen Fakten, Hosting-/Auslands-Platzhalter und Links zu SwissAnwalt/PrivacyBee/EDÖB. Beide Seiten sind per Footer-Link auf jeder Seite mit einem Klick erreichbar.
- **Keine Cookies / kein Tracking / lokale Systemschriften** → kein Cookie-Banner nötig. Three.js r160 (MIT) und das Panda-Icon sind lokal eingebunden; es gibt keine externen Requests.

## Vor der Veröffentlichung
1. Platzhalter in `impressum.html` (und Hosting-Platzhalter in `datenschutz.html`) durch echte Angaben ersetzen.
2. Die Seiten **über HTTPS** anbieten (SSL-Zertifikat beim Hoster).
3. Für eine rechtsgültige revDSG-Datenschutzerklärung die verlinkten Schweizer Generatoren nutzen; diese Seite ist technische Information, keine Rechtsberatung.
4. Name/Logo/Domain markenrechtlich prüfen (IGE); keine AGB nötig, da kein Online-Shop / keine kostenpflichtigen Bestellungen.
5. Bei kommerzieller Nutzung die Impressum-Angaben entsprechend ergänzen.

## Download-Datei
Der Download-Button verweist auf `downloads/Bambu Setup 1.1.0.exe` (75,7 MB, fertig gebauter NSIS-Installer).
So wird sie aktualisiert:
1. `C:\Bambu\build-installer.bat` ausführen (Node.js erforderlich)
2. Die fertige `.exe` aus `C:\Bambu\dist\` nach `downloads\Bambu Setup 1.1.0.exe` kopieren
3. Falls sich der Dateiname ändert: `INSTALLER_FILE` in `script.js` und den `href` in `index.html` anpassen

Fehlt die Datei bei HTTP(S), zeigt ein Klick auf den Download-Button eine verständliche Anleitung statt eines toten Links.

## Dateien
- `index.html`, `impressum.html`, `datenschutz.html` – Seiten & Struktur
- `styles.css` – Design, Responsive-Layout, Animationen, Rechtsseiten
- `script.js` – 3D-Steuerung, Tier-Auswahl, Chat-Demo, Sprach-Events, Download-Logik
- `assets/bambu3d.js` – Original-3D-Rig, Pixel-Texturen & Animationen aus `C:\Bambu\index.html`
- `assets/three.min.js` – Three.js r160 (MIT), lokal
- `assets/i18n.js` – DE/EN-Wörterbuch und Sprachumschaltung
- `assets/bambu.png`, `assets/bambu.ico` – Original-Icon aus `C:\Bambu`
- `downloads/Bambu Setup 1.1.0.exe` – fertiger Installer
