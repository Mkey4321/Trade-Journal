# Trade OS – Einrichtung als eigene Web-App

Trade OS läuft danach unter deiner eigenen Adresse (`https://DEINNAME.github.io/trade-os/`), ohne Claude drumherum. Auf dem Handy und dem PC lässt es sich wie eine App installieren. Deine Trades und Screenshots synchronisieren sich über dein eigenes, kostenloses Supabase-Konto.

Dauer: etwa 20–30 Minuten, am besten am PC.

---

## 1. GitHub-Konto erstellen

1. Auf **github.com/signup** ein Konto erstellen. Dein Benutzername kommt später in die Adresse der App.
2. E-Mail bestätigen.

## 2. Supabase-Projekt erstellen (Datenbank für den Sync)

1. Auf **supabase.com** → *Start your project* → **Continue with GitHub**.
2. **New project**:
   - Name: `trade-os`
   - Database Password: *Generate*. Das Passwort irgendwo sicher speichern (brauchst du normalerweise nie).
   - Region: eine in Europa, z.B. *Central EU (Frankfurt)*, oder Zürich, falls angeboten.
   - Plan: **Free**
3. Warten, bis das Projekt bereit ist (1–2 Minuten).

## 3. Tabelle und Speicher anlegen

1. Links **SQL Editor** → *New query*.
2. Den ganzen Inhalt der Datei **`setup.sql`** hineinkopieren → **Run**.
3. Es sollte *Success. No rows returned* erscheinen.

## 4. Login einstellen

Links **Authentication** → **Sign In / Providers** (je nach Version auch *Providers → Email*):

- **Confirm email** ausschalten → *Save*.
  (Du bist der einzige Nutzer. So musst du keine Bestätigungs-Mail abwarten.)

## 5. Die zwei Werte für die App kopieren

**Project Settings** (Zahnrad) → **API Keys** bzw. **Data API**:

- **Project URL**, z.B. `https://abcdefgh.supabase.co`
- **anon public** Key bzw. **Publishable key** (beginnt mit `eyJ…` oder `sb_publishable_…`)

> ⚠️ Niemals den **service_role**- bzw. **secret**-Key verwenden. Der gehört nie in die App.

## 6. App auf GitHub hochladen

1. Auf GitHub oben rechts **+** → **New repository**.
   - Name: `trade-os`
   - **Public** (nötig für die kostenlose Webseite; im Repo liegt nur der App-Code, **keine** Trades)
   - *Create repository*
2. Auf der leeren Repo-Seite den Link **uploading an existing file** anklicken.
3. Den entpackten Ordner öffnen und **alles darin** ins Browserfenster ziehen: `index.html`, `config.js`, `sync.js`, `sw.js`, `manifest.json`, `setup.sql`, `README.md` und die Ordner `icons` und `vendor`.
4. Unten **Commit changes**.

## 7. Supabase-Werte eintragen

1. Im Repo auf **`config.js`** klicken → Stift-Symbol (*Edit*).
2. `PASTE_PROJECT_URL_HERE` durch deine Project URL ersetzen und `PASTE_ANON_KEY_HERE` durch den anon/publishable Key. Die Anführungszeichen bleiben stehen.
3. **Commit changes**.

## 8. Webseite einschalten

1. Im Repo **Settings** → links **Pages**.
2. *Source*: **Deploy from a branch**, *Branch*: **main**, Ordner **/ (root)** → **Save**.
3. 1–2 Minuten warten und die Seite neu laden. Oben steht dann *Your site is live at* `https://DEINNAME.github.io/trade-os/`.

## 9. Konto anlegen und alte Daten importieren (am PC)

1. Die Adresse öffnen. Es erscheint *Sign in to Trade OS*.
2. **No account yet? Create one** → E-Mail und ein Passwort (mind. 8 Zeichen) → *Create account*.
3. In der App oben rechts auf **M** (Settings) → **Import backup** → die Datei **`trade-os-backup-2026-12-13.json`** wählen.
4. Es erscheint *Imported 4 trades*. Die Screenshots werden automatisch hochgeladen (kurz *Saving…*, dann *Synced*).

> Die Backup-Datei **nicht** auf GitHub hochladen. Das Repo ist öffentlich.

## 10. Neue Registrierungen sperren

In Supabase → **Authentication** → **Sign In / Providers** → **Allow new users to sign up** ausschalten → *Save*.
Dein eigenes Konto funktioniert weiterhin. So kann sich niemand sonst ein Konto in deinem Projekt anlegen.

## 11. Als App installieren

- **iPhone:** Adresse in **Safari** öffnen → einloggen → Teilen-Symbol → **Zum Home-Bildschirm**.
- **Android:** In Chrome öffnen → Menü ⋮ → **App installieren**.
- **PC/Mac:** In Chrome oder Edge öffnen → in der Adressleiste das Installieren-Symbol (Bildschirm mit Pfeil).

---

## Gut zu wissen

- **Sync:** Änderungen werden automatisch gespeichert (*Saving… → Synced*). Hast du auf dem anderen Gerät etwas geändert, erscheint *Updated on another device* → **Load**.
- **Offline:** Ohne Internet bleiben Änderungen auf dem Gerät und werden beim nächsten Mal hochgeladen.
- **Konto / Abmelden / Jetzt synchronisieren:** Settings → Button **Cloud sync** (neben *Import backup*).
- **Pause bei Nicht-Benutzung:** Ein kostenloses Supabase-Projekt wird pausiert, wenn es etwa eine Woche kaum benutzt wurde. Du bekommst vorher eine E-Mail. Die Daten bleiben erhalten. Zum Reaktivieren: Supabase-Dashboard → Projekt → **Resume project**. Bis dahin funktioniert die App lokal weiter.
- **Backup:** Ab und zu in den Settings **Export backup (JSON)** machen und die Datei an einem sicheren Ort aufbewahren.
- **Alte Claude-Version:** Nicht mehr parallel benutzen, sonst gibt es zwei verschiedene Journale. Als Notfall-Kopie kannst du sie behalten.
