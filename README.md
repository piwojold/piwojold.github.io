# piwojold.github.io

Witryna **Biały Wywiad // Akademia OSINT**. Strony są jawne, wersje angielskie leżą w `en/`.

Hasłem witryny są nadal zamknięte: `rozpoznanie-obszaru.html`, `platforma-osint.html`, `tgmon.html`,
`trening-osint.html`, `trening-slp-2222.html` i `trening-slp-3333.html` (lista `ZAMKNIETE` w `tools/strona.mjs`;
AES-256-GCM, klucz z hasła przez PBKDF2-SHA256, 600 000 iteracji). Część z nich ma też własne, osobne hasła.

Nowa strona jawna: dodaj plik `.html` i wpis w `materialy.js`.

## Edycja zamkniętych stron

```bash
export BW_HASLO="hasło witryny"          # albo BW_KLUCZ="klucz base64"
node tools/strona.mjs odszyfruj          # repo → zrodla/ (katalog w .gitignore)
# … edytujesz pliki w zrodla/ …
node tools/strona.mjs zaszyfruj          # zrodla/ → repo (tylko zmienione pliki)
node tools/strona.mjs sprawdz            # kontrola przed commitem
```

## Automaty (GitHub Actions)

Workflowy potrzebują sekretu repozytorium **`BW_KLUCZ`** (Settings → Secrets and variables
→ Actions). Wartość: `node tools/strona.mjs klucz` przy ustawionym `BW_HASLO`.

- `brief.yml` – codzienny brief: dodaje wydanie do jawnego `brief-data.js`. Gdy jest `BW_KLUCZ`,
  dokłada też wydania z archiwum `dobowy-brief-data.enc` (14.11–9.12.2026).
- `ocoka-quality.yml` – testy OCOKA Planer na opublikowanej stronie.
- `kontrola-szyfrowania.yml` – przy każdym pushu sprawdza, czy zamknięte strony są zaszyfrowane.

Brief redagowany ręcznie: `tools/BRIEF-INSTRUKCJA.md`.
