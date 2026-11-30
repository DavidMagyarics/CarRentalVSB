# Akceptační testy – AI verze CarRentalVSB

Automatické akceptační testy AI verze aplikace (`ai-version/`). Ke každému z 12 případů užití
(`docs/use-cases.md`) jsou sepsaná **akceptační kritéria** – co musí platit, abychom mohli říct, že
případ užití funguje – a ke každému kritériu **scénář ověření** a **test**, který scénář provede
v prohlížeči jako skutečný uživatel.

| Soubor | Obsah |
|---|---|
| `criteria.json` | Případy užití → akceptační kritéria (UC4-K1, UC4-K2, …) → scénář ověření krok za krokem |
| `tests/ucXX-*.spec.ts` | Jeden soubor na případ užití, jeden test na kritérium (název testu = kritérium) |
| `tests/helpers.ts` | Přípravné kroky scénářů („Given“): přihlášení, testovací auto, rezervace, data v otevírací době |
| `scripts/start-backend.mjs` | Spustí backend s čistou databází, log ukládá do `.tmp/backend.log` (kontrola notifikace UC8a) |
| `scripts/report.mjs` | Z výsledků vytvoří akceptační protokol `ACCEPTANCE-REPORT.md` (✓ / ✗ u každého kritéria) |
| `ACCEPTANCE-REPORT.md` | Poslední akceptační protokol |

Seznam všech nalezených chyb je v [`../docs/BUGS.md`](../docs/BUGS.md).

## Spuštění (Windows cmd)

Potřeba je backend venv a frontend balíčky AI verze (viz `ai-version/README.md`):

```cmd
cd C:\Users\David\CarRentalVSB\ai-version\acceptance-tests
npm install
npm test
npm run report
```

Testy si samy spustí backend (port 8099, vždy nová databáze s demo daty) i frontend (port 5199),
takže nekolidují s aplikací, kterou máš puštěnou. Grafický přehled běhu: `npx playwright show-report`.

## Jak číst výsledek

- **✓** – kritérium je splněné (test prošel).
- **✗ známá chyba #N** – aplikace kritérium nesplňuje a chyba je zapsaná jako GitHub issue. Test je
  označený `test.fail()`, takže CI zůstává zelené. Až se chyba opraví, test začne „nečekaně procházet“
  a připomene, že je potřeba označení odebrat.
- **✗ test selhal** – nová, dosud nezapsaná chyba (nebo chyba testu) – je potřeba ji prošetřit.
