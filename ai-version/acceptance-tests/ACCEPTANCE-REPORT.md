# Akceptační protokol – CarRentalVSB (AI verze)

Automaticky vygenerováno z běhu akceptačních testů (`npm test` a `npm run report` ve složce `ai-version/acceptance-tests`), 30. 11. 2026 10:01:21.

**Splněno 47 z 47 kritérií** (✓ splněno, ✗ nesplněno).

| Případ užití | Kritérií | ✓ | ✗ |
|---|---|---|---|
| UC1 Registrace | 4 | 4 | 0 |
| UC2 Přihlášení | 4 | 4 | 0 |
| UC3 Prohlížení a filtrování aut | 5 | 5 | 0 |
| UC4 Vytvoření rezervace | 6 | 6 | 0 |
| UC4a Kontrola dostupnosti | 5 | 5 | 0 |
| UC5 Zrušení rezervace | 5 | 5 | 0 |
| UC6 Moje rezervace | 3 | 3 | 0 |
| UC7 Kontakt na podporu | 2 | 2 | 0 |
| UC8 Potvrzení rezervace (admin) | 4 | 4 | 0 |
| UC8a Odeslání notifikace | 1 | 1 | 0 |
| UC9 Správa vozového parku (admin) | 5 | 5 | 0 |
| UC10 Všechny rezervace (admin) | 3 | 3 | 0 |

## UC1 – Registrace

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC1-K1** Nový zákazník se zaregistruje jménem, e-mailem a heslem a je hned přihlášený | Otevři stránku Vytvořit účet → Vyplň jméno, nový e-mail a heslo (6+ znaků) → Klikni na Zaregistrovat se → V hlavičce je jméno zákazníka a tlačítko Odhlásit |  |
| ✓ | **UC1-K2** Nový účet má roli zákazník (vidí Moje rezervace, nevidí admin záložky) | Zaregistruj nový účet → V hlavičce je záložka Moje rezervace → Záložky Všechny rezervace a Vozový park chybí |  |
| ✓ | **UC1-K3** Registrace s už použitým e-mailem je odmítnuta srozumitelnou hláškou | Zaregistruj účet s e-mailem X → Odhlas se a zkus znovu registraci s e-mailem X → Zobrazí se chyba, že e-mail už je zaregistrovaný, uživatel zůstane nepřihlášený |  |
| ✓ | **UC1-K4** Heslo kratší než 6 znaků nejde použít | Vyplň registraci s heslem 123 → Odešli formulář → Účet nevznikne, uživatel zůstane nepřihlášený |  |

## UC2 – Přihlášení

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC2-K1** Zákazník se přihlásí správným e-mailem a heslem | Otevři Přihlásit → Zadej customer@carrental.cz / customer123 → V hlavičce je jméno Jan Novák |  |
| ✓ | **UC2-K2** Špatné heslo je odmítnuto a uživatel zůstane nepřihlášený | Zadej customer@carrental.cz / spatneheslo → Zobrazí se hláška o nesprávném e-mailu nebo heslu → V hlavičce zůstane Přihlásit |  |
| ✓ | **UC2-K3** Admin se přihlásí stejným formulářem a vidí administrátorské záložky | Zadej admin@carrental.cz / admin123 → V hlavičce jsou záložky Všechny rezervace a Vozový park |  |
| ✓ | **UC2-K4** Po odhlášení zmizí jméno i chráněné záložky | Přihlas se jako zákazník → Klikni na Odhlásit → V hlavičce je znovu Přihlásit a chybí Moje rezervace |  |

## UC3 – Prohlížení a filtrování aut

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC3-K1** Bez přihlášení je vidět nabídka aut s fotkou, pobočkou a cenou za den i hodinu | Otevři úvodní stránku bez přihlášení → Zobrazí se karty aut → Každá karta má fotku, pobočku, cenu / den a cenu / hod |  |
| ✓ | **UC3-K2** Filtr kategorie zobrazí jen auta zvolené kategorie | Vyber Kategorie = SUV → Všechny zobrazené karty mají štítek SUV |  |
| ✓ | **UC3-K3** Filtr ceny za den zobrazí jen auta v zadaném rozsahu | Zadej Cena/den od 1000 a do 1500 → Všechna zobrazená auta mají cenu za den mezi 1 000 a 1 500 Kč |  |
| ✓ | **UC3-K4** Filtr pobočky zobrazí jen auta dané pobočky | Vyber Pobočka = Praha – Letiště → Všechny zobrazené karty patří pobočce Praha – Letiště |  |
| ✓ | **UC3-K5** Když filtrům nic neodpovídá, zobrazí se informativní hláška | Zadej Cena/den od 99999 → Nezobrazí se žádné auto → Zobrazí se hláška Žádná auta neodpovídají zvoleným filtrům |  |

## UC4 – Vytvoření rezervace

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC4-K1** Nepřihlášený je po kliknutí na Rezervovat poslán na přihlášení a pak se otevře formulář | Bez přihlášení klikni u auta na Rezervovat → Otevře se přihlášení s výzvou k přihlášení → Po přihlášení se otevře formulář rezervace pro stejné auto |  |
| ✓ | **UC4-K2** Termín mimo otevírací dobu (víkend) nejde odeslat | V rezervaci zadej vyzvednutí v sobotu → Zobrazí se chyba o otevírací době Po–Pá 8–20 → Tlačítko Odeslat rezervaci je neaktivní |  |
| ✓ | **UC4-K3** Vrácení před vyzvednutím nejde odeslat | Zadej vrácení dřív než vyzvednutí → Zobrazí se chyba → Tlačítko Odeslat rezervaci je neaktivní |  |
| ✓ | **UC4-K4** Platný termín ukáže, že je auto dostupné, a odhad ceny podle ceníku | Zadej pondělí 9:00 – úterý 12:00 (27 hodin) → Zobrazí se Termín je dostupný → Odhad ceny = 1 × cena za den + 3 × cena za hodinu |  |
| ✓ | **UC4-K5** Odeslaná rezervace se uloží jako Čeká na schválení se spočítanou cenou a platbou | Odešli platnou rezervaci s platbou Hotově → Zobrazí se potvrzení o vytvoření → V Moje rezervace je rezervace se stavem Čeká na schválení, cenou a platbou Hotově |  |
| ✓ | **UC4-K6** Platba kartou vyžaduje platné údaje karty (prošlá karta odeslat nejde) | Zvol platbu Kartou → Zadej kartu s platností 01/20 → Tlačítko Odeslat je neaktivní; s platností do budoucna se aktivuje |  |

## UC4a – Kontrola dostupnosti

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC4a-K1** Termín překrývající potvrzenou rezervaci je obsazený a nejde odeslat | Auto má potvrzenou rezervaci v pondělí 9–17 → Jiný zákazník zadá pondělí 10–12 stejného auta → Zobrazí se, že auto je v termínu obsazené, odeslat nejde |  |
| ✓ | **UC4a-K2** Rezervace čekající na schválení termín neblokuje | Auto má jen nepotvrzenou rezervaci (DRAFT) v pondělí 9–17 → Jiný zákazník zadá stejný termín → Termín je dostupný |  |
| ✓ | **UC4a-K3** Navazující termín je dostupný | Auto má potvrzenou rezervaci pondělí 9–12 → Jiný zákazník zadá pondělí 12–15 → Termín je dostupný |  |
| ✓ | **UC4a-K4** Auto, které po skončení půjčení ještě nebylo vráceno, nejde rezervovat | Potvrzená rezervace auta už skončila, ale admin auto neoznačil jako vrácené → Jiný zákazník zadá termín v dalším týdnu → Zobrazí se, že auto je obsazené, odeslat nejde |  |
| ✓ | **UC4a-K5** Po označení auta jako vráceného je auto znovu dostupné | Admin u půjčení po termínu klikne na Auto vráceno → Jiný zákazník zadá termín v dalším týdnu → Termín je dostupný |  |

## UC5 – Zrušení rezervace

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC5-K1** Zákazník zruší svou čekající rezervaci | Zákazník má rezervaci Čeká na schválení → V Moje rezervace klikne Zrušit a potvrdí → Stav je Zrušena |  |
| ✓ | **UC5-K2** Potvrzenou rezervaci jde zrušit před začátkem půjčení | Zákazník má potvrzenou rezervaci v budoucnu → Klikne Zrušit a potvrdí → Stav je Zrušena |  |
| ✓ | **UC5-K3** Po začátku půjčení rezervaci zrušit nejde | Zákazník má potvrzenou rezervaci, jejíž začátek už nastal → V Moje rezervace u ní chybí tlačítko Zrušit → Server zrušení odmítne (409) |  |
| ✓ | **UC5-K4** Zákazník nemůže zrušit cizí rezervaci | Zákazník A má rezervaci → Zákazník B pošle požadavek na její zrušení → Server odpoví 403 a rezervace zůstane beze změny |  |
| ✓ | **UC5-K5** Admin může zrušit rezervaci kteréhokoli zákazníka | Zákazník má čekající rezervaci → Admin ve Všechny rezervace klikne Zrušit a potvrdí → Stav je Zrušena |  |

## UC6 – Moje rezervace

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC6-K1** Zákazník vidí jen své rezervace | Zákazníci A a B mají každý jednu rezervaci → A otevře Moje rezervace → Vidí jen svou rezervaci, ne rezervaci B |  |
| ✓ | **UC6-K2** U rezervace je vidět auto, termín, cena, platba a stav | Zákazník otevře Moje rezervace → Položka obsahuje název auta, datum vyzvednutí a vrácení, cenu v Kč, způsob platby a stav |  |
| ✓ | **UC6-K3** Nepřihlášený se na Moje rezervace nedostane | Bez přihlášení otevři adresu /my-reservations → Aplikace přesměruje na Přihlášení |  |

## UC7 – Kontakt na podporu

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC7-K1** Tlačítko Podpora je na každé stránce | Projdi úvodní stránku, přihlášení a Moje rezervace → Na každé je vpravo dole tlačítko Podpora |  |
| ✓ | **UC7-K2** Panel podpory ukáže telefon a e-mail jako odkazy tel: a mailto: | Klikni na Podpora → Otevře se panel s telefonem (tel:) a e-mailem (mailto:) → Tlačítko Zavřít panel skryje |  |

## UC8 – Potvrzení rezervace (admin)

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC8-K1** Admin potvrdí čekající rezervaci a zákazník ji vidí jako potvrzenou | Zákazník vytvoří rezervaci → Admin ve Všechny rezervace klikne Potvrdit → Stav je Potvrzena u admina i v Moje rezervace zákazníka |  |
| ✓ | **UC8-K2** Zákazník rezervaci potvrdit nemůže | Zákazník v Moje rezervace nemá tlačítko Potvrdit → Požadavek zákazníka na potvrzení server odmítne (403) |  |
| ✓ | **UC8-K3** Když je termín mezitím potvrzený jiné rezervaci, potvrzení se odmítne | Dva zákazníci mají čekající rezervace na stejný termín a auto → Admin potvrdí první → Při potvrzení druhé se zobrazí chyba a zůstane Čeká na schválení |  |
| ✓ | **UC8-K4** Již potvrzenou rezervaci nejde potvrdit znovu | Rezervace je potvrzená → U admina už nemá tlačítko Potvrdit → Server druhé potvrzení odmítne (409) |  |

## UC8a – Odeslání notifikace

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC8a-K1** Po potvrzení se zákazníkovi odešle notifikace | Admin potvrdí rezervaci zákazníka → V logu serveru je záznam o notifikaci s e-mailem zákazníka |  |

## UC9 – Správa vozového parku (admin)

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC9-K1** Admin přidá auto a to se objeví v nabídce | Admin ve Vozový park klikne Přidat auto → Vyplní značku, model, SPZ, ceny a uloží → Auto je v tabulce i v nabídce aut |  |
| ✓ | **UC9-K2** Admin upraví cenu auta a nová cena se zobrazí v nabídce | Admin u auta klikne Upravit → Změní cenu za den a uloží → V nabídce je nová cena |  |
| ✓ | **UC9-K3** Admin smaže auto a s ním zmizí i jeho rezervace | Auto má rezervaci zákazníka → Admin klikne Smazat a potvrdí → Auto zmizí z nabídky a rezervace z Moje rezervace zákazníka |  |
| ✓ | **UC9-K4** Auto s neexistující pobočkou nejde uložit | Admin pošle nové auto s neexistující pobočkou → Server odpoví 404 a auto nevznikne |  |
| ✓ | **UC9-K5** Zákazník nemá přístup ke správě vozového parku | Zákazník nevidí záložku Vozový park → Adresa /admin/fleet ho vrátí na úvodní stránku → Server přidání auta zákazníkem odmítne (403) |  |

## UC10 – Všechny rezervace (admin)

| | Kritérium | Scénář ověření | Poznámka |
|---|---|---|---|
| ✓ | **UC10-K1** Admin vidí rezervace všech zákazníků i s jejich jménem a e-mailem | Dva různí zákazníci mají rezervace → Admin otevře Všechny rezervace → Vidí obě rezervace se jménem a e-mailem zákazníka |  |
| ✓ | **UC10-K2** Zákazník se na Všechny rezervace nedostane | Zákazník nevidí záložku Všechny rezervace → Adresa /admin/reservations ho vrátí na úvodní stránku → Server seznam všech rezervací zákazníkovi odmítne (403) |  |
| ✓ | **UC10-K3** Půjčení po termínu je v seznamu výrazně označené, aby admin věděl, že auto chybí | Potvrzená rezervace skončila a auto nebylo vráceno → Admin otevře Všechny rezervace → Rezervace má stav Potvrzena · po termínu a tlačítko Auto vráceno |  |
