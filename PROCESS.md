# Prozessdokument – dmtree Community Prototype

## 1. Herangehensweise an das Problem

Zu Beginn habe ich die Aufgabenstellung analysiert und die drei Kernbereiche identifiziert:

- **Informationen** (News, Updates)
- **Ideen & Feedback** (Community-Vorschläge mit Bewertung)
- **Austausch** (strukturierte Kommunikation)

Um ein besseres Verständnis für typische Community-Strukturen zu bekommen, habe ich mir Plattformen wie Reddit und Discourse angeschaut. Daraus habe ich abgeleitet, welche Funktionen mein Prototyp enthalten sollte:

- Beitragserstellung mit Kategorien
- Upvote-System als Feedback-Mechanismus
- Gruppenchat für organisationsübergreifenden Austausch

## 2. Technologie-Entscheidungen

### Warum Supabase?

Die Anforderungen umfassen Authentifizierung, Datenbank, Realtime-Kommunikation und Benutzerverwaltung. Supabase bietet all diese Funktionen integriert:

- Magic-Link-Authentifizierung (passwortlos)
- PostgreSQL-Datenbank mit Row Level Security (RLS)
- Realtime-Funktionen für Chat & Votes
- Einfache API-Integration

Eine Eigenimplementierung dieser Bereiche hätte den Rahmen des Prototyps gesprengt.

### Warum Next.js?

Next.js ermöglicht sowohl Frontend als auch serverseitige Logik in einem Projekt. Vorteile:

- Kein separates Backend nötig
- App Router für moderne Routing-Struktur
- Server Components für Datenbank-Zugriffe
- Client Components für Interaktivität
- Gute Integration mit Supabase

## 3. Datenbank- und Architektur-Design

### Tabellen-Struktur

| Tabelle | Zweck |
|---------|-------|
| `profiles` | Benutzerprofile mit Rolle (user/admin) und Display-Name |
| `posts` | Beiträge mit Kategorien (idea, news, feedback) |
| `votes` | Upvotes mit Unique-Constraint (ein Vote pro User/Post) |
| `messages` | Chat-Nachrichten mit user_id und room_id |
| `chat_rooms` | Dynamisch verwaltbare Chat-Räume (HOAI, MEP, Allgemein) |

### Wichtige Architekturentscheidungen

- **Chat-Räume dynamisch** – Erweiterbar ohne Code-Änderungen
- **RLS-Policies** – Sicherheit auf Datenbank-Ebene
- **Caching** – Reduzierung unnötiger Datenbankanfragen (Nachrichten, Vote-States)
- **Separation of Concerns** – Services (`lib/services/`) für Datenbank-Interaktionen

## 4. Einsatz von KI-Tools

Ich habe KI-Assistenten (ChatGPT, Copilot) gezielt als Unterstützung eingesetzt:

| Bereich | Einsatz |
|---------|---------|
| **Architektur** | Planung der Datenbankstruktur, Service-Layer, Komponenten-Aufteilung |
| **Next.js 15** | Verständnis von Server/Client Components, App Router, Middleware |
| **Supabase** | Realtime-Einrichtung, RLS-Policies, Magic-Link-Auth, JOIN-Queries |
| **Debugging** | Fehlersuche bei TypeScript, Cache-Problemen, Realtime-Subscriptions |
| **Optimierung** | Typisierung, Fehlerbehandlung, Performance (`.maybeSingle()` vs `.single()`) |

Die finale Integration und Anpassung erfolgte eigenständig – KI war ein Werkzeug, kein Ersatz für eigenes Verständnis.

## 5. Iterative Entwicklung & Priorisierung

**Priorität 1 (stabil umgesetzt):**
- Magic-Link Authentifizierung
- Beiträge erstellen & anzeigen
- Upvote-System (mit Unique-Constraint)
- Realtime-Chat (3 Räume)

**Priorität 2 (teilweise/konzeptionell vorbereitet):**
- Admin-Funktionen (Chat-Löschen umgesetzt, Raum-Erstellung UI nicht final)
- Caching-Strategien
- Rollenkonzept

**Nicht implementiert (bewusst priorisiert):**
- Teilen von Beiträgen
- Benachrichtigungen
- Pagination
- Datei-Uploads

## 6. Herausforderungen & Lösungen

### 1. Realtime-Votes – Delete-Problem

**Problem:** Beim Entfernen eines Votes wurde der aktuelle Stand nicht bei allen Clients korrekt aktualisiert. Andere Benutzer sahen die Änderung erst nach einem manuellen Neuladen der Seite.

**Ursache:** Die Realtime-Synchronisation von DELETE-Events in Kombination mit dem optimistischen UI-Update und dem `userVoted`-Status erwies sich als komplex. Der Listener im `UpvoteButton` hat DELETE-Events zwar empfangen, aber die Aktualisierung des Vote-Counts und des User-Vote-Status konnte nicht zuverlässig für alle Clients konsistent gestaltet werden.

**Lösungsansatz (nicht vollständig gelöst):**  
Ich habe versucht, über einen globalen Realtime-Listener im Feed alle Vote-Änderungen zu verarbeiten, aber die Inkonsistenzen blieben teilweise bestehen. Dieses Problem konnte ich innerhalb des vorgegebenen Zeitrahmens nicht vollständig beheben.

**Was ich daraus gelernt habe:**  
In Zukunft würde ich mich intensiver mit der Zustandsverwaltung von Realtime-Events und der Synchronisation zwischen mehreren Clients beschäftigen, bevor ich optimistische UI-Updates implementiere. 
### 2. Server-only vs. Client Components

**Problem:** `getCurrentUser()` aus `lib/auth/user.ts` war als `server-only` markiert, wurde aber in Client Components verwendet.

**Lösung:** Trennung der Auth-Logik – Server Components nutzen `getCurrentUser()`, Client Components erhalten `userId` als Props.

### 3. Display-Name im Chat

**Problem:** Nachrichten speichern nur `user_id`, aber das UI benötigt den Anzeigenamen.

**Lösung:** JOIN mit `profiles`-Tabelle in `getMessages()` und separater Cache für Profile-Namen in Realtime-Subscription.

### 4. Doppelte Votes (Unique-Constraint)

**Problem:** Kurz aufeinanderfolgende Klicks konnten doppelte Votes erzeugen.

**Lösung:** UNIQUE-Constraint `(user_id, post_id)` in der Datenbank + optimistisches UI-Update mit Rollback bei Fehler.

## 7. Was gut funktioniert hat

- **Authentifizierung** – Magic Link zuverlässig
- **Realtime-Chat** – Sofortige Nachrichtenübermittlung
- **Projektstruktur** – Saubere Trennung von Components, Services, lib
- **Supabase-Integration** – Auth, DB, Realtime aus einer Hand
- **Responsive Navigation** – Desktop-Dropdown + mobiles Hamburger-Menü
- **Caching** – Reduzierte Datenbankabfragen bei Nachrichten

## 8. Was nicht vollständig funktioniert hat

- **Realtime-Vote-Delete** – Das Entfernen eines Votes wird nicht bei allen Clients sofort korrekt angezeigt (teilweise Reload nötig). Das Problem ist bekannt, konnte aber im Zeitrahmen nicht vollständig gelöst werden.
- **Admin-Raum-Erstellung** – Backend-Logik vorhanden, UI nicht final integriert
- **Beitrag teilen** – Nur als Platzhalter im UI

## 9. Was ich mit mehr Zeit verbessern würde

- **Realtime-Votes vollständig stabilisieren** – DELETE-Events zuverlässig synchronisieren
- **Admin-Oberfläche** – Raum-Erstellung und Beitrags-Moderation im UI
- **Benachrichtigungen** – Bei neuen Nachrichten oder Upvotes
- **Pagination / Infinite Scroll** – Bessere Performance bei vielen Beiträgen
- **Datei-Uploads** – Bilder zu Beiträgen
- **Tests** – Unit- und Integrationstests
- **Erweiterte Cache-Strategien** – Redis oder SWR für bessere Performance

## 10. Fazit

Das Projekt war eine wertvolle Erfahrung, um moderne Webtechnologien (Next.js 15, Supabase, Realtime) praktisch einzusetzen. Besonders die Kombination aus Server Components für Datenzugriffe und Client Components für interaktive Features hat gut funktioniert.

Die Herausforderungen mit Realtime-Votes haben mein Verständnis für Zustandsmanagement und Supabase-Events vertieft. KI-Tools habe ich gezielt als produktive Unterstützung genutzt – nicht als Ersatz für eigenes Nachdenken.

Der Prototyp erfüllt die Mindestanforderungen und zeigt darüber hinaus erste Ansätze für Skalierbarkeit (dynamische Chat-Räume, Caching, Rollenkonzept).

---
