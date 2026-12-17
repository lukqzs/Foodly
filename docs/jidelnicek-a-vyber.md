# Foodly — sestavení jídelníčku a výběr receptů

Ročníkový projekt · Lukáš Vaník · 4ITA · prosinec 2026

Aplikace má čtyři záložky (spodní navigace, `src/app/_layout.tsx`):

| Záložka | Co dělá | Úkol |
|---|---|---|
| Recepty | swipování karet s recepty | 2.1 |
| Výběr | úprava vybraných jídel a vytvoření plánu | 2.2, 1.2 |
| Jídelníček | hotový plán po dnech | 1.2 |
| Nastavení | preference a parametry plánu (listopad) | – |

---

## 1. Implementace sestavení jídelníčku

Logika je v `src/data/planner.ts` a je oddělená od obrazovek, takže jde samostatně otestovat (`src/data/planner.test.ts`, 9 testů, spuštění `npm test`).

### 1.1 Systém pro výběr vhodných jídel podle nastavení uživatele

Funkce `suitableRecipes` vrátí recepty, které:

1. se hodí na dané jídlo (snídaně, oběd, večeře, svačina) podle `Recipe.mealTypes`,
2. projdou preferencemi a omezeními z nastavení: způsob stravování, alergeny, vyloučené suroviny, maximální doba přípravy a obtížnost (`matchesPreferences` z listopadu).

Při sestavování plánu se k tomu přidávají další pravidla z parametrů jídelníčku:

- stejný recept nejvýše tolikrát za týden, kolik je nastaveno (`maxRepeatsPerWeek`),
- stejný recept nikdy dvakrát v jednom dni,
- recepty, které uživatel ve feedu přeskočil nebo z výběru odebral, se automaticky nedoplňují.

### 1.2 Vytvoření jídelního plánu pro vybrané dny

Funkce `buildPlan` sestaví plán takto:

1. **Dny.** Plán začíná nejbližším dnem, který má uživatel v nastavení jako „Plán začíná“ (`planStartDate`), a trvá zvolený počet dní (1–7).
2. **Jídla.** Pro každý den projde jídla, která chce uživatel plánovat, v pořadí snídaně → oběd → večeře → svačina.
3. **Nejdřív výběr uživatele.** Na každé místo dá nejdřív recept z výběru (swipnutý doprava), tolikrát, kolikrát si ho uživatel zvolil. Přednost má recept, kterému zbývá nejvíc zařazení.
4. **Automatické doplnění.** Pokud je zapnuté, prázdná místa doplní nejméně použitým vhodným receptem, aby se jídla střídala.
5. **Vaření na dva dny.** Pokud je zapnuté, večeře se uvaří pro dvojnásobek porcí a další den je z ní oběd (označený jako zbytek).
6. **Upozornění.** Plán vrátí i seznam prázdných míst (pro která nebyl vhodný recept) a vybraných receptů, které se nevešly. Obrazovka Jídelníček na obojí upozorní a poradí, co udělat.

Výsledek se uloží do telefonu (`foodly.plan.v1`) a obrazovka Jídelníček (`src/screens/PlanScreen.tsx`) ho zobrazí po dnech: jídlo, recept, čas, porce, kalorie na porci a orientační součet kalorií za den na osobu proti dennímu cíli.

---

## 2. Implementace výběru receptů

### 2.1 Rozhraní pro procházení a výběr receptů

Obrazovka Recepty (`src/screens/FeedScreen.tsx`) ukazuje recepty jako karty, jednu po druhé, podobně jako Tinder:

- **Swipe doprava** (nebo tlačítko ♥) = recept jde do výběru.
- **Swipe doleva** (nebo tlačítko ✕) = přeskočit, recept se už neukáže.
- Karta se při tažení naklání a ukazuje nápis CHCI / PŘESKOČIT. Rozhodnutí padne po posunu o víc než 120 bodů, kratší posun kartu vrátí zpět.
- Na kartě je místo pro video (reels / TikTok), typy jídla, čas, obtížnost, kalorie a suroviny.
- Ukazují se jen recepty, které odpovídají nastavení. Po změně nastavení se nabídka hned přepočítá.
- Když uživatel projde všechny recepty, může projít přeskočené znovu.

Každé rozhodnutí se hned uloží jako `SwipeDecision` (`foodly.swipes.v1`), takže výběr zůstane i po zavření aplikace.

### 2.2 Úprava výběru jídel před vytvořením plánu

Obrazovka Výběr (`src/screens/SelectionScreen.tsx`):

- ukazuje všechny recepty swipnuté doprava,
- u každého jde nastavit, **kolikrát za týden** ho zařadit (1 až limit opakování z nastavení),
- recept jde **odebrat** z výběru,
- upozorní, když recept po změně nastavení už neodpovídá preferencím nebo se hodí jen na jídlo, které uživatel neplánuje,
- nahoře ukazuje, kolik jídel je vybráno a kolik jich plán potřebuje (např. „4 z 21“),
- přepínač **automatického doplnění** zbylých míst,
- tlačítko **Vytvořit jídelníček** sestaví plán a otevře ho.

Z hotového jídelníčku se jde tlačítkem zpět do výběru, upravit ho a plán vytvořit znovu.

---

## Změny v datech

- `SwipeDecision.timesPerWeek`: kolikrát recept zařadit (jen u swipu doprava).
- `MealPlanEntry.leftover`: oběd ze včerejší večeře.
- `MealPlan`: výsledek sestavení (položky, prázdná místa, nevešlé recepty).

ER diagram (`docs/foodly.mwb`, `docs/foodly-er-diagram.png`) má tyto sloupce doplněné.

---

## Odkud jsou recepty

Recepty jsou zatím **natvrdo v kódu** (hardcoded), v souboru `src/data/catalog.ts`:

- `INGREDIENTS`: 26 surovin, u každé kategorie a alergeny,
- `RECIPES`: 10 ukázkových receptů (typy jídla, strava, čas, obtížnost, kalorie, suroviny).

Aplikace je načítá přímo z tohoto souboru, nic se nestahuje z internetu ani z databáze. Videa (`Recipe.video`) zatím chybí, proto karta ukazuje „Video doplníme při kurátorství“.

Plán do budoucna (viz `docs/datovy-navrh.md`, část 1.2): recepty se ručně vyberou z reels/TikToků, uloží do databáze podle schématu `docs/foodly-schema.sql` a aplikace je bude stahovat ze serveru. Ostatní kód se nemusí měnit, protože pracuje jen s typem `Recipe`.

## Kde je v kódu výběr jídel podle nastavení (úkol 1.1)

V kódu je označený poznámkou `ÚKOL 1.1`:

1. `src/data/filter.ts`, funkce `matchesPreferences`: pravidla (strava, čas, obtížnost, alergeny, vyloučené suroviny).
2. `src/data/planner.ts`, funkce `suitableRecipes`: pravidla + typ jídla, používá ji sestavení jídelníčku.
3. `src/screens/FeedScreen.tsx`: feed ukazuje jen recepty, které projdou nastavením.
