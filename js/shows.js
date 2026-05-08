// ============================================================
//  STACJA SHIBUYA — shows.js
//  Dodawaj tutaj kolejne audycje.
//
//  audioUrl: link bezpośredni z Internet Archive
//  Format:   https://archive.org/download/{IDENTYFIKATOR}/{PLIK.WAV}
//
//  Jak zdobyć link:
//  1. Wgraj plik na archive.org (konto darmowe)
//  2. Wejdź na stronę wgranego elementu
//  3. Kliknij prawym na plik → "Kopiuj adres linku"
// ============================================================

const SHOWS = [
  {
    id: 1,
    title: "Stacja Shibuya #001",
    date: "2024-01-15",
    duration: "58:22",
    description: "Pierwsza edycja audycji. Deep house z klimatem nocnego Tokio — selekcja z Japonii i Europy.",
    audioUrl: "https://archive.org/download/TWOJ_IDENTYFIKATOR/audycja001.wav",
    tags: ["deep house", "japan", "no. 001"]
  },
  {
    id: 2,
    title: "Stacja Shibuya #002",
    date: "2024-01-29",
    duration: "61:05",
    description: "Drugi epizod — techno, ambient i elektronika bez granic czasowych.",
    audioUrl: "https://archive.org/download/TWOJ_IDENTYFIKATOR/audycja002.wav",
    tags: ["techno", "ambient", "no. 002"]
  },
  // Dodaj kolejne epizody tutaj w tym samym formacie...
];
