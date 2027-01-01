/* English version of ../materialy.js, built from it. */
const MATERIALY = [
  {
    tytul: "OCOKA Planer",
    rodzaj: "Tool",
    plik: "ocoka.html",
    krotko: "OCOKA Planer",
    skrot: "Terrain, MGRS, DOCX/PDF report",
    polecany: true,
    opis: "OCOKA terrain analysis on open basemaps: MGRS grid, automatic assessment, weather, and DOCX and PDF reports.",
    tagi: ["GEOINT", "MGRS", "terrain", "report"]
  },
  {
    tytul: "Obsidian for OSINT — Complete Course",
    rodzaj: "Course",
    plik: "obsidian-kurs.html",
    krotko: "Obsidian for OSINT",
    skrot: "An analyst's vault from scratch",
    polecany: true,
    opis: "A step-by-step course from zero: analyst's vault, relationship graph, Dataview, web clipping, automation and reporting.",
    tagi: ["Obsidian", "from scratch", "Dataview"]
  },
  {
    tytul: "Obsidian OSINT Field Manual",
    rodzaj: "Course",
    plik: "obsidian-osint-field-manual.html",
    opis: "A field manual in three levels: basic, intermediate and advanced techniques for working in Obsidian.",
    tagi: ["Obsidian", "manual", "3 levels"]
  },
  {
    tytul: "Investigative OSINT Methodology",
    rodzaj: "Course",
    plik: "metodyka-osint-sledczy.html",
    opis: "A method for investigating people and entities: confidence levels and the rule of three, source evaluation (Admiralty), evidence hygiene, legality (GDPR), identity pivots, geolocation and link analysis, with 16 working templates to download.",
    tagi: ["methodology", "investigative", "16 templates", "GDPR"]
  },
  {
    tytul: "Strażnica",
    rodzaj: "Tool",
    plik: "straznica.html",
    skrot: "Drones and missiles near the border, 3D",
    polecany: true,
    opis: "An analyst console: it reads Ukrainian monitoring channels, joins drone and missile reports into tracks and calculates the distance from the Polish border. The site runs a demo with a made-up flight.",
    tagi: ["3D map", "drones", "monitoring", "border"]
  },
  {
    tytul: "OSINT Shelf",
    rodzaj: "Tool",
    plik: "regal-osint.html",
    skrot: "1221 tools, pivots from an indicator",
    polecany: true,
    opis: "A directory of 1221 OSINT tools on 23 shelves: Polish registries, sources on Belarus, Russia, Ukraine, Europe and the US, maps, media and malware. Plus a museum of 46 abandoned tools. Paste a domain, IP address or coordinates and get ready-made links to check it. Favourites, notes and your own entries stay in the browser.",
    tagi: ["directory", "1221 tools", "pivots", "Polish registries", "BLR, RUS, UKR, EU, USA"]
  },
  {
    tytul: "Area Reconnaissance",
    rodzaj: "Tool",
    plik: "../rozpoznanie-obszaru.html", pl: true,
    skrot: "MGRS area, objects on a map",
    haslo: true,
    opis: "Searches an area set by MGRS coordinates for lodging, emergency services, institutions and companies and marks them on a map.",
    tagi: ["GEOINT", "MGRS", "map"]
  },
  {
    tytul: "Daily OSINT Brief: Poland",
    rodzaj: "Tool",
    plik: "dobowy-brief.html",
    krotko: "Daily brief",
    skrot: "PMESII, map, edition archive",
    polecany: true,
    opis: "A daily review of open sources for Poland in the PMESII layout: event map, voivodeship filter, epistemic labels and an archive of editions.",
    tagi: ["PMESII", "monitoring", "map", "archive"]
  },
  {
    tytul: "OSINT Platform",
    rodzaj: "Tool",
    plik: "../platforma-osint.html", pl: true,
    krotko: "OSINT Platform",
    skrot: "SOCMINT Workbench + Academy",
    polecany: true,
    haslo: true,
    opis: "SOCMINT Workbench + Academy: search across FB, X, Instagram, VK, OK and Telegram, a tactical map with MGRS/OCOKA, infrastructure pivots and interactive lessons.",
    tagi: ["SOCMINT", "Workshop", "Academy"]
  },
  {
    tytul: "TGMON — Telegram monitoring",
    rodzaj: "Tool",
    plik: "../tgmon.html", pl: true,
    krotko: "TGMON",
    skrot: "Telegram, translation, map, 5W",
    haslo: true,
    opis: "A Windows program for monitoring public Telegram channels: translation into Polish beside the original, your own queries, a map with the same basemaps as OCOKA Planer, a 5W card in INTREP layout, PDF/Word reports and an OPSEC mode. Comes with an installer and a from-zero manual.",
    tagi: ["Telegram", "Windows", "5W / INTREP", "OPSEC"]
  },
  {
    tytul: "OSINT Training",
    rodzaj: "Course",
    plik: "../trening-osint.html", pl: true,
    haslo: true,
    opis: "Self-study material for the OSINT Toolkit training: 6 modules with lessons, quizzes and flashcards, a training case, a 14-day plan, an analyst's workshop and an exam.",
    tagi: ["6 modules", "quizzes", "exam"]
  },
  {
    tytul: "SLP 2222 Training",
    rodzaj: "Training",
    plik: "../trening-slp-2222.html", pl: true,
    haslo: true,
    opis: "STANAG 6001 trainer: Russian from level 1 to 2. Reading, listening, vocabulary, grammar, inflection, writing and speaking, plus exam simulations.",
    tagi: ["STANAG 6001", "Russian", "1 → 2"]
  },
  {
    tytul: "SLP 3333 Training",
    rodzaj: "Training",
    plik: "../trening-slp-3333.html", pl: true,
    haslo: true,
    opis: "STANAG 6001 trainer: English to level 3. Exam texts and recordings, Use of English, timed writing, strategies and quick tests.",
    tagi: ["STANAG 6001", "English", "→ 3"]
  },
  {
    tytul: "Eighth-Grade Exam Review — English",
    rodzaj: "Course",
    plik: "../repetytorium-osmoklasisty.html", pl: true,
    opis: "A study programme for the Polish eighth-grade exam, following the Repetytorium Ósmoklasisty textbook (Macmillan): 14 units and reviews with page references, glossary, flashcards, quizzes, grammar, writing tasks and a schedule up to May 2027.",
    tagi: ["eighth-grade exam", "English", "14 units"]
  }
];

const RODZAJE = {
  "Tool": { mnoga: "Tools", slug: "narzedzia", kolor: "var(--tool)",
    opis: "Applications for an analyst's daily work: terrain analysis, source monitoring, SOCMINT." },
  "Course":      { mnoga: "Courses", slug: "kursy", kolor: "var(--course)",
    opis: "Structured learning from the ground up: lessons, quizzes, flashcards, training cases and exams." },
  "Training":   { mnoga: "Training", slug: "treningi", kolor: "var(--training)",
    opis: "STANAG 6001 language trainers with exam simulations, writing and speaking." }
};
