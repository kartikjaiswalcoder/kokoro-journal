# Kokoro Journal 心

> *A quiet sanctuary for your thoughts, moods, and daily reflections.*

**Kokoro (心)** is a Japanese concept uniting heart, mind, and spirit. Kokoro Journal is designed as a distraction-free, aesthetic digital stationery where self-reflection feels as tactile, peaceful, and gentle as opening a fresh paper notebook with a warm cup of tea.

---

## 🌸 Key Highlights

- **Lined Paper Aesthetics** — A warm, nostalgic notebook canvas with subtle ruled lines, delicate typography, and responsive layouts.
- **Dynamic Ambient Mood Theming** — Six pastel emotional palettes that seamlessly tint the entire interface, calendar, and music player based on how you feel.
- **Integrated Dual-Deck Lo-Fi Player** — Seamless ambient playlists tailored to each mood, with pre-buffering, custom YouTube search, and drag-and-drop track reordering.
- **Thoughtful AI Reflections** — Poetic, distilled daily summaries powered by Google Gemini that help you look back at your personal growth.
- **Gentle Habit Building** — Streak tracking centered around kindness, accompanied by daily rotating whispers instead of high-pressure gamification.
- **Total Privacy by Default** — Per-user database row-level security, private photo storage, and local-device sign-out options.

---

## 📖 Feature Breakdown

### 1. The Notepad
- **Tactile Writing Canvas**: Clean, lined notebook interface designed for zero friction and pure focus.
- **Mood Tagging**: Express how you feel with one of six emotional tones:
  - 🌸 **Happy** — Soft cherry blossom pink
  - ✨ **Excited** — Warm sunlit peach/orange
  - 🍃 **Calm** — Gentle matcha & sage green
  - ☁️ **Okay** — Soft cloud grey
  - 💧 **Sad** — Quiet twilight blue
  - ⚡ **Anxious** — Muted coral rose
- **Photo Memories**: Attach moments to your days with automatic client-side image compression and private, encrypted cloud storage.
- **Optimistic Saving & Keyboard Shortcuts**: Instant draft persistence with full `Ctrl + S` / `Cmd + S` support featuring tactile button feedback.
- **Safety Guards**: Discard warnings preserve unsaved thoughts, and double-click shields prevent accidental closures.

### 2. Living Calendar
- **Emotional Heatmap**: Each day tile softly reflects your chosen mood color, turning months into a visual tapestry of your emotional journey.
- **Keyboard & Mouse Navigation**: Fast navigation via arrow keys and `Enter`, with safeguards preventing accidental interactions with future dates.

### 3. Ambient Mood Playlists
- **Curated Default Soundtracks**: Handpicked lo-fi beats, ambient piano, rain acoustics, and calming soundscapes mapped to every mood.
- **Dual-Deck Engine**: Two hidden audio decks pre-buffer the next track muted in the background for gapless, instant music transitions.
- **Custom Playlists**: Search YouTube directly from the app to add your favorite tracks to any mood.
- **Drag-and-Drop Curation**: Smooth, physics-based row reordering with customizable track queues and playback modes (*Play in Order* & *Shuffle*).

### 4. Reflections & Search
- **AI Reflections**: On-demand, concise daily digests that capture the essence of your entries without fluff or corporate tone.
- **Smart Timeline**: A unified feed of all past moments with line-capped previews.
- **Fuzzy Search Engine**: Lightning-fast search across both raw journal entries and saved reflections, normalizing punctuation, accents, and case.

### 5. Daily Whispers & Streaks
- Rather than aggressive badges or guilt-inducing streak alerts, Kokoro celebrates consistency with quiet mindfulness:
  - *“A first page. That's how every story begins. 🍃”*
  - *“Listening to what today had to say. 🍃”*
  - *“A quiet cup of tea for your mind.”*
  - *“Small moments captured before they drift away. 🌸”*
  - *“Returning to your pages, one quiet day at a time.”*
  - *“Every word is an act of gentle care.”*

---

## 🛠️ Architecture & Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | TanStack Start v1 (React 19, Vite, Edge-ready SSR) |
| **Styling** | Tailwind CSS v4 with dynamic OKLab color tokens |
| **Icons & UI** | Lucide Icons, Radix UI Primitives, Sonner |
| **Interactivity** | `@dnd-kit` for fluid playlist sorting |
| **AI Integration** | Google Gemini SDK for contextual reflection generation |
| **Audio** | Dual YouTube IFrame API decks with pre-buffering |
| **Database & Auth** | PostgreSQL with strict Row-Level Security (RLS) & Google OAuth |
| **Storage** | Private authenticated media bucket with signed URL caching |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ / Bun
- Modern browser with Web Audio & Service Worker support

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/kokoro-journal.git
   cd kokoro-journal
