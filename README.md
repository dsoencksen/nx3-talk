<!--
  - SPDX-FileCopyrightText: 2026 NX3 contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

# NX3 Talk – Änderungen gegenüber Nextcloud Talk Desktop

Dieser Fork basiert auf [nextcloud/talk-desktop](https://github.com/nextcloud/talk-desktop). Diese Datei listet auf, was hier geändert wurde und wo. Die Original-Dokumentation steht in [README.md](https://github.com/nextcloud/talk-desktop/blob/main/README.md).

Vergleichsbasis: Upstream-Stand `e7ef04ea` (Merge PR #2118). Beim Aktualisieren vom Upstream sollten die genannten Dateien auf Konflikte geprüft werden.

## 1. Änderungen auf einen Blick

- Eigenes NX3-Talk-Design mit angepassten Farben, Icons, Logos und Titelleiste.
- NX3-Server im Login vorausgefüllt.
- Angepasste Texte und deutsche Übersetzungen.
- Farbige Statusringe um Avatare und hervorgehobene Konversationen.
- Schwebende Kacheln für Teilnehmende mit erhobener Hand im Anruf.
- Zentrale Anzeige bei stummgeschaltetem eigenem Mikrofon.
- Mikrofonstatus auf Teilnehmerkacheln statt separater Videoanzeige.
- Direkte Auswahl von Kachel- und Sprecheransicht ohne Mehrsprecheransicht.
- Konversationen während eines Anrufs in einem neuen Fenster öffnen.
- Chat-Seitenleiste durch Klick auf die aktive Konversation umschalten.
- Markdown-Werkzeugleiste am Nachrichtenfeld.
- Eigene Chat- und Anruftöne auswählen, vorhören und zurücksetzen.
- Ausgegraute, gesperrte Oberfläche bei erkanntem Serverausfall oder Wartungsmodus.

## 2. Branding und Identität

| Was | Wo |
|---|---|
| Paketname `nx3-talk`, Produktname „NX3 Talk“, Desktop-Name `net.nx3-ds.talk.desktop`, Repo-/Bug-URLs auf den Fork | [package.json](./package.json), [package-lock.json](./package-lock.json) |
| Version bleibt bei `2.3.6`. Der Nextcloud-Server lehnt zu niedrige Client-Versionen mit HTTP 426 ab (siehe User-Agent in `src/app/appProtocol.ts`) | [package.json](./package.json) |
| Anwendungsname „NX3 Talk“ | [build/build.config.json](./build/build.config.json) |
| Server-Domain `https://cloud.nx3-ds.net`, Markenfarben (`#95C11F`), Schriftfarbe, Verlauf. Daraus werden die App-IDs abgeleitet (macOS `net.nx3-ds.cloud.talk.mac`, Windows/Linux `net.nx3-ds.cloud.talk`) | [.overrides/build.config.json](./.overrides/build.config.json) |
| Neue Option `brandFontColor` wird auf Splash-Screen und Schließen-Symbol angewendet | [build/BuildConfig.types.ts](./build/BuildConfig.types.ts), [src/welcome/welcome.html](./src/welcome/welcome.html) |
| Icons und Logos (App-Icon, Tray-Icons, Installer-Hintergründe, Sechseck-Logos) | [img/](./img) (u. a. `img/icons/`, `talk-icon-*.svg`, `talk-logo*.svg`), [scripts/dmg-background-generator.html](./scripts/dmg-background-generator.html), [scripts/wix-background-generator.html](./scripts/wix-background-generator.html) |
| REUSE-Metadaten (Paketname, Download-URL) | [REUSE.toml](./REUSE.toml) |

## 3. Texte und Login-Dialog

- „Nextcloud“ bzw. „Nextcloud Talk“ in Fehlermeldungen wird durch „NX3“ bzw. den Anwendungsnamen ersetzt, der Domain-Platzhalter im Login nutzt die konfigurierte Domain: [src/authentication/renderer/AuthenticationApp.vue](./src/authentication/renderer/AuthenticationApp.vue)
- Deutsche Übersetzungen dazu: [l10n/de.json](./l10n/de.json), [l10n/de.js](./l10n/de.js), [l10n/de_DE.json](./l10n/de_DE.json), [l10n/de_DE.js](./l10n/de_DE.js)
- Dev-Anwendungsname „NX3 Talk (dev)“: [src/main.js](./src/main.js)

## 4. Updates über den Fork

- Der Update-Check liest Releases aus `dsoencksen/nx3-talk`. Unter macOS wird das Asset mit `-arm64` gewählt, sonst `-x64`: [src/app/githubRelease.service.ts](./src/app/githubRelease.service.ts)
- Der Nutzer lädt den Installer nur herunter, installiert wird manuell.

## 5. Build und Release

- **GitHub-Workflow** wird mit einem Release-Tag gestartet. Er erwartet ein vorhandenes Draft-Release mit dem lokal gebauten macOS-Installer, baut anschließend Windows (x64), lädt die Installer hoch und veröffentlicht das Release: [.github/workflows/release.yml](./.github/workflows/release.yml)
- **Nur Apple Silicon** (kein Universal-Build). Skriptnamen angepasst: [scripts/prepare-release-packages.mjs](./scripts/prepare-release-packages.mjs)
- **macOS-Signatur ohne Apple-Zertifikat:** ad-hoc mit Bundle-ID und Entitlements, damit Mikrofon-/Kamerazugriff und der Start mit Hardened Runtime funktionieren (`identity: '-'`, `hardenedRuntime: false`). Mit gesetzten `APPLE_*`-Secrets bleibt das Standardverhalten (Signatur und Notarisierung): [forge.config.js](./forge.config.js)
- Zusätzliche Entitlements `allow-jit`, `allow-unsigned-executable-memory`, `disable-library-validation`: [resources/macos/entitlements.plist](./resources/macos/entitlements.plist)
- `iconUrl` für den Windows-Installer zeigt auf den Fork: [forge.config.js](./forge.config.js)
- `.gitignore` ignoriert `.overrides/` nicht mehr komplett. `build.config.json`, `talk.custom.css` und `styles/` werden mit eingecheckt, `.vscode/` ebenfalls: [.gitignore](./.gitignore), [.vscode/settings.json](./.vscode/settings.json)

Hinweise:
- Die macOS-App ist **nicht notarisiert**. Auf jedem Mac einmal `xattr -cr "/Applications/NX3 Talk.app"` ausführen, auch nach Updates.
- Die Windows-App ist **nicht signiert**. Smart App Control blockiert sie deshalb.

Release erstellen:

```bash
TAG="v$(node -p "require('./package.json').version")"
npm run release:package -- --mac-arm64
DMG="$(find out/make -type f -name '*-macos-arm64.dmg' -print -quit)"
test -n "$DMG"
git tag "$TAG"
git push origin "$TAG"
gh release create "$TAG" "$DMG" \
  --draft \
  --title "$TAG" \
  --generate-notes \
  --verify-tag
gh workflow run release.yml \
  --ref main \
  -f tag="$TAG"
```

Der Workflow prüft, ob Tag und `package.json` übereinstimmen und ob das Draft-Release ein macOS-arm64-DMG enthält. Das Release bleibt bis zum erfolgreichen Windows-Upload ein Entwurf.

## 6. Talk-Fenster: Anpassungen und Zusatzfunktionen

Die eingebaute Talk-Weboberfläche (`node_modules/@nextcloud/talk`) bleibt unverändert. Anpassungen erfolgen im Renderer; einzelne Talk-Komponenten werden beim Build durch lokale Varianten ersetzt.

| Funktion | Wo |
|---|---|
| Eigene CSS-Regeln für das Talk-Fenster (Titelleiste „NX3 ⬢ Talk“, Statusringe an Avataren, Hervorhebung von Konversationen mit markiertem Zähler, schwebende „Hand gehoben“-Kacheln im Anruf, Mikrofon-durchgestrichen-Anzeige, Markdown-Toolbar-Stile) | [.overrides/talk.custom.css](./.overrides/talk.custom.css), eingebunden in [src/talk/renderer/talk.main.ts](./src/talk/renderer/talk.main.ts) |
| Während eines Anrufs öffnen Klicks auf eine Konversation ein neues Fenster, ein Klick auf die aktive Konversation schaltet die Chat-Seitenleiste um | [src/talk/renderer/nx3Customizations.ts](./src/talk/renderer/nx3Customizations.ts) |
| Kachel- und Sprecheransicht direkt über Icons auswählen; die Mehrsprecheransicht entfällt und gespeicherte Mehrsprecher-Einstellungen werden zurückgesetzt | [src/talk/renderer/CallView/BottomBar.vue](./src/talk/renderer/CallView/BottomBar.vue), [webpack.renderer.config.js](./webpack.renderer.config.js) |
| Mikrofonstatus an Teilnehmerkacheln anzeigen; die Videoanzeige entfällt | [src/talk/renderer/CallView/VideoBottomBar.vue](./src/talk/renderer/CallView/VideoBottomBar.vue), [webpack.renderer.config.js](./webpack.renderer.config.js) |
| Eigene Chat- und Anruftöne in den Desktop-Einstellungen auswählen, vorhören und zurücksetzen. Unterstützt werden OGG, MP3 und WAV; die Dateien werden ins App-Datenverzeichnis kopiert | [src/talk/renderer/Settings/components/UiCustomSound.vue](./src/talk/renderer/Settings/components/UiCustomSound.vue), [src/app/customSounds.ts](./src/app/customSounds.ts), [src/shared/sounds.ts](./src/shared/sounds.ts) |
| Bei erkanntem Serverausfall oder Wartungsmodus wird die Talk-Oberfläche ausgegraut und gesperrt; die Erreichbarkeit wird automatisch erneut geprüft | [src/talk/renderer/useServerAvailability.ts](./src/talk/renderer/useServerAvailability.ts), [src/talk/renderer/TalkDesktop.vue](./src/talk/renderer/TalkDesktop.vue) |
| Markdown-Toolbar über dem Nachrichtenfeld | [src/talk/renderer/markdownToolbar.ts](./src/talk/renderer/markdownToolbar.ts) |
| Dev-Modus: App beendet sich bei `SIGINT`/`SIGTERM`/`SIGHUP` | [src/app/nx3.dev.ts](./src/app/nx3.dev.ts), eingebunden in [src/main.js](./src/main.js) |
| Nextcloud-Server-Styles (v35) als Theming-Grundlage | [.overrides/styles/35/](./.overrides/styles/35) |

Hinweis: Die Statusringe in der CSS-Datei hängen an den deutschen `aria-label`-Texten („Benutzerstatus: Online“ usw.) und funktionieren nur mit deutscher Oberfläche.

## 7. Bekannte Einschränkungen

- Die macOS-Stimmisolierung lässt sich nicht aus der App erzwingen. In Talk Rausch-/Echo-/Verstärkungsoptionen testen, im Kontrollzentrum den Mikrofonmodus wählen.
- Es gibt keine eigene Datenschutz- oder Hilfeseite. `helpUrl` und `privacyUrl` zeigen weiter auf nextcloud.com.

## 8. Upstream aktualisieren

1. Upstream-Remote hinzufügen und mergen: `git remote add upstream https://github.com/nextcloud/talk-desktop && git fetch upstream && git merge upstream/main`
2. Konflikte besonders in `package.json`, `forge.config.js`, `webpack.renderer.config.js`, `src/main.js`, `src/talk/renderer/talk.main.ts`, `src/authentication/renderer/AuthenticationApp.vue` und `src/app/githubRelease.service.ts` prüfen. Die lokalen Komponenten unter `src/talk/renderer/CallView/` mit der eingebundenen Talk-Version abgleichen.
3. Version in `package.json` nur anheben, nie unter die Mindestversion des Servers setzen.
