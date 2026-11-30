# Dokument chyb – AI verze CarRentalVSB

Všechny chyby, které jsme v AI verzi aplikace (vygenerované z UML diagramů) našli – od verze BETA po
akceptační testy verze 2.1. Každá je zapsaná jako GitHub issue.

| Stav | Počet |
|---|---|
| Opraveno (verze 1.0 – 1.1) | 5 |
| Otevřené (nalezeno při akceptačních testech verze 2.1) | 2 |
| **Celkem** | **7** |

## Přehled

| Issue | Chyba | Jak jsme ji našli | Co chybělo v diagramech | Oprava | Stav |
|---|---|---|---|---|---|
| [#8](https://github.com/DavidMagyarics/CarRentalVSB/issues/8) | Kategorie, převodovka a palivo auta byly volný text – šlo uložit „blabla“ nebo „water“ | Proklikání administrace, test API | Povolené hodnoty polí auta | Jen povolené hodnoty, výběr ve formuláři | ✓ opraveno ve **v1.0** |
| [#9](https://github.com/DavidMagyarics/CarRentalVSB/issues/9) | Admin si mohl sám vytvořit a pak i potvrdit rezervaci | Test API s tokenem admina | Kdo smí rezervaci vytvořit | Rezervaci vytváří jen zákazník (admin dostane 403) | ✓ opraveno ve **v1.0** |
| [#10](https://github.com/DavidMagyarics/CarRentalVSB/issues/10) | Formulář přijal platební kartu s prošlou platností (01/20) | Proklikání rezervace | Pravidla pro údaje karty | Kontrola měsíce a roku platnosti | ✓ opraveno ve **v1.0.1** |
| [#11](https://github.com/DavidMagyarics/CarRentalVSB/issues/11) | Hodinová cena mohla být vyšší než denní (5 000 Kč/h, 100 Kč/den) | Test API | Vztah cen {hodinová ≤ denní} | Validace cen (422) | ✓ opraveno ve **v1.0.2** |
| [#12](https://github.com/DavidMagyarics/CarRentalVSB/issues/12) | V české aplikaci byly anglické popisky (Manual, Petrol, Hatchback) | Proklikání nabídky aut | Jednotný jazyk UI | České popisky | ✓ opraveno ve **v1.1** |
| [#21](https://github.com/DavidMagyarics/CarRentalVSB/issues/21) | Chybová hláška odmítnuté akce s rezervací hned zmizí | Akceptační test **UC8-K3** | – (chyba implementace) | navrženo: hlášku po obnovení seznamu nemazat | ✗ **otevřeno** |
| [#22](https://github.com/DavidMagyarics/CarRentalVSB/issues/22) | Nevrácené auto jde po skončení termínu znovu rezervovat | Rozbor stavu COMPLETED, ověřeno testem API | Pozdní vrácení auta (stav „po termínu“) | navrženo: stav OVERDUE, auto blokované do vrácení | ✗ **otevřeno** |

## Otevřené chyby

### #21 – Chybová hláška odmítnuté akce zmizí

- **Kroky:** dva zákazníci mají čekající rezervaci na stejné auto a termín → admin potvrdí první →
  admin klikne **Potvrdit** u druhé.
- **Očekávané (UC8, alternativní tok A2):** potvrzení se odmítne a admin uvidí hlášku „Auto je
  v tomto termínu už jinou rezervací potvrzeno“.
- **Skutečné:** server správně odpoví `409 Conflict` a rezervace zůstane „Čeká na schválení“, ale
  žádná hláška se neukáže – nastaví se a hned ji smaže obnovení seznamu (`useReservations` v
  `frontend/src/pages/ReservationsPages.tsx`).
- **Dopad:** střední – data jsou v pořádku, ale admin ani zákazník nevědí, proč akce neprošla.
  Týká se všech akcí na stránkách *Moje rezervace* a *Všechny rezervace*.

### #22 – Nevrácené auto jde po termínu znovu rezervovat

- **Kroky:** potvrzená rezervace, jejíž termín už skončil, ale admin auto neoznačil jako vrácené →
  jiný zákazník si to auto rezervuje na další týden.
- **Očekávané:** auto zůstane blokované, dokud ho admin neoznačí jako vrácené, a admin vidí, že je
  půjčení po termínu.
- **Skutečné:** rezervace zůstane navždy „Potvrzena · probíhá“, auto je podle systému volné a nová
  rezervace se vytvoří (201).
- **Dopad:** vysoký – auto, které není na pobočce, se dá půjčit dalšímu zákazníkovi.
- **Příčina:** případy užití ani stavové diagramy pozdní vrácení neřeší, AI ho proto nemodelovala.

## Známá omezení (ne chyby)

- **Souběžné potvrzení:** dvě potvrzení stejného termínu ve stejném okamžiku by mohla projít obě –
  potvrzení nepoužívá zamykání. Je to zaznamenané riziko už v sekvenčním diagramu UC8.
- **Zrušení zaplacené rezervace:** potvrzenou a zaplacenou rezervaci lze před začátkem zrušit, vrácení
  peněz ale systém neeviduje (platby jsou jen evidence, ne platební brána).
