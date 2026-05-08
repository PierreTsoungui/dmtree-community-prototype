# dmtree Community Prototype

> Werkstudent IT-Development – Take-Home Assignment

Dieser Prototyp realisiert eine Community-Plattform mit **Beiträgen (News/Ideen/Feedback)**, **Upvotes** und einem **organisationsübergreifenden Gruppenchat**.  
Entwickelt mit Next.js 14 (App Router), Supabase (Auth + Realtime + Datenbank) und Tailwind CSS / shadcn/ui.
 **Detaillierte Beschreibung des Arbeitsprozesses, der Architekturentscheidungen und der Nutzung von KI-Tools befindet sich in [`PROCESS.md`](./PROCESS.md).*
---

## Features (Mindestanforderungen + Erweiterungen)

* **Authentifizierung** – Passwortloses Login per Magic Link über Supabase Authentication
* **Content-Bereich** – Beiträge erstellen und anzeigen mit Kategorien wie *News*, *Idee* und *Feedback*
* **Interaktion** – Upvote-System mit Einschränkung auf einen Vote pro Benutzer
* **Kommunikation** – Realtime-Chat mit mehreren themenspezifischen Räumen (z. B. HOAI, MEP, Allgemein)
* **Admin-Funktionen** – Admins können Nachrichten löschen und neue Chat-Räume erstellen (Backend implementiert, UI teilweise vorbereitet)
* **Responsive Design** – Responsive Benutzeroberfläche für Desktop- und Mobile-Geräte
* **Optimistische UI** – Sofortige visuelle Aktualisierung bei Upvotes für ein flüssigeres Nutzererlebnis
* **Realtime-Funktionen** – Live-Aktualisierung von Chatnachrichten und Votes über Supabase Realtime
* **Caching** – Einfaches clientseitiges In-Memory-Caching zur Reduzierung unnötiger Datenbankabfragen


##  Technologie-Stack

| Bereich          | Technologie                              |
| ---------------- | ---------------------------------------- |
| Framework        | Next.js 14 (App Router, Turbopack)       |
| Datenbank & Auth | Supabase (PostgreSQL, Realtime, RLS)     |
| UI               | Tailwind CSS, shadcn/ui, Lucide Icons    |
| Sprache          | TypeScript                               |

---

##  Lokale Installation & Setup

### 1. Repository klonen

```bash
git clone https://github.com/dein-repo/dmtree-community-prototype.git
cd dmtree-community-prototype

## Installation & Setup

### 1. Abhängigkeiten installieren

```bash
npm install
```

---

### 2. Supabase-Projekt einrichten

Erstelle ein kostenloses Projekt auf Supabase:

* https://supabase.com

Notiere dir anschließend folgende Werte aus den **Project Settings → API**:

* `Project URL`
* `anon public key`

---

### 3. Datenbank-Setup ausführen

Öffne im Supabase Dashboard den **SQL Editor** und führe den Inhalt der Datei aus:

```text
/sql/00_setup.sql
```

Die Datei befindet sich im Projektverzeichnis unter `/sql`.

---

### 4. Realtime aktivieren

Aktiviere im Supabase Dashboard unter:

```text
Database → Replication
```

Realtime für folgende Tabellen:

* `messages`
* `votes`

---

### 5. Umgebungsvariablen anlegen

Erstelle im Projekt-Root eine Datei `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

---

### 6. Entwicklungsserver starten

```bash
npm run dev
```

Die Anwendung ist anschließend erreichbar unter:

```text
http://localhost:3000
```

---

## Registrierung & Login

Die Authentifizierung erfolgt über einen Magic Link per E-Mail.

1. Über „Registrieren“ eine E-Mail-Adresse eingeben
2. Den zugesendeten Magic Link öffnen
3. Der Benutzer wird automatisch eingeloggt

---

## Admin-Testzugang

Um einem Benutzer Admin-Rechte zu geben, kann im Supabase SQL Editor folgende Query ausgeführt werden:

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'deine@email.com';
```

Admins können aktuell:

* Chat-Nachrichten löschen
* Neue Chat-Räume erstellen

(Hinweis: Die Oberfläche für das Erstellen neuer Räume wurde nur teilweise umgesetzt.)

---

## Projektstruktur (Auszug)

```text
dmtree-community-prototype/
├── app/                     # Next.js App Router
│   ├── (auth)/              # Login & Registrierung
│   ├── (dashboard)/         # Feed, Chat, Profil
│   └── api/                 # Optionale API-Routen
│
├── components/              # Wiederverwendbare UI-Komponenten
│   ├── chat/
│   ├── layout/
│   └── posts/
│
├── lib/
│   ├── auth/                # Auth-Helfer
│   ├── supabase/            # Browser-/Server-Clients
│   ├── services/            # Datenbank-Services
│   └── constants/           # Konfigurationen & UI-Konstanten
│
├── sql/
│   └── 00_setup.sql
│
├── public/
└── README.md
```

---

## Mögliche Erweiterungen

* Benachrichtigungen bei neuen Antworten
* Passwort-Reset / erweitertes Auth-System
* Projektspezifische Chat-Räume
* Beitragsbilder & Medienuploads
* Verbesserte Moderationsfunktionen

---

## Hinweis

Dieses Projekt wurde im Rahmen des Bewerbungsprozesses bei dmtree Technologies als technischer Prototyp entwickelt und ist nicht für den produktiven Einsatz vorgesehen.
