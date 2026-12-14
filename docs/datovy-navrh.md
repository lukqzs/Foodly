# Foodly — návrh datové části a uživatelského nastavení

Ročníkový projekt · Lukáš Vaník · 4ITA · listopad 2026

Hlavní princip aplikace: uživatel nezískává recepty z klasického seznamu, ale **swipuje krátká videa s recepty (reels / TikToky) jako na Tinderu**. Swipe doprava recept uloží, swipe doleva ho přeskočí. Z uložených receptů se pak sestaví týdenní jídelníček a z něj nákupní seznam.

---

## 1. Návrh datové části aplikace

### 1.1 Struktura dat

Data jsou rozdělená do dvou skupin:

- **Katalog** (stejný pro všechny uživatele, jen pro čtení): suroviny a recepty.
- **Uživatelská data** (uložená v telefonu): nastavení, výsledky swipů, jídelníček, nákupní seznam.

```mermaid
erDiagram
    INGREDIENT ||--o{ RECIPE_INGREDIENT : "je v"
    RECIPE ||--|{ RECIPE_INGREDIENT : obsahuje
    RECIPE ||--o| VIDEO_SOURCE : "pochází z"
    RECIPE ||--o{ SWIPE_DECISION : "swipnut jako"
    RECIPE ||--o{ MEAL_PLAN_ENTRY : "naplánován v"
    INGREDIENT ||--o{ SHOPPING_ITEM : "nakupuje se jako"
    USER_SETTINGS ||--|| PREFERENCES : obsahuje
    USER_SETTINGS ||--|| PLAN_SETTINGS : obsahuje
```

| Entita | Klíčové údaje | K čemu slouží |
|---|---|---|
| **Ingredient** (surovina) | id, název, kategorie v obchodě, alergeny | Společný číselník surovin. Díky němu jde v nákupním seznamu sečíst stejné suroviny (2× 200 g rajčat = 400 g) a recept lze vyřadit podle alergenu. |
| **Recipe** (recept) | id, název, video, typy jídla, vhodná stravování, doba přípravy, obtížnost, počet porcí, kcal na porci, suroviny, postup | Jedna karta ve feedu. |
| **RecipeIngredient** | id suroviny, množství, jednotka | Množství je pro výchozí počet porcí receptu, aplikace ho přepočítá. |
| **VideoSource** | platforma (TikTok / Instagram / YouTube), odkaz, autor | Video, ze kterého recept pochází. Ukládá se jen odkaz, ne samotné video. |
| **SwipeDecision** | id receptu, like / skip, čas | Výsledek swipu. Liknuté recepty = „Uložené recepty“, přeskočené se už ve feedu neukážou. |
| **MealPlanEntry** | datum, typ jídla, id receptu, počet porcí | Jedno políčko jídelníčku (např. pondělí – oběd). |
| **ShoppingItem** | surovina nebo vlastní název, množství, jednotka, odškrtnuto | Položka nákupního seznamu. Vlastní položka nemá id suroviny. |
| **UserSettings** | preferences + plan | Nastavení uživatele (viz kapitola 2). |

Přesná definice všech typů je v kódu: `src/data/types.ts`.

ER diagram pro MySQL Workbench: stejný model zapsaný jako MySQL schéma je v `docs/foodly-schema.sql`. Seznamy (stravování, typy jídel, alergeny v nastavení) jsou v něm rozepsané do vazebních tabulek. Hotový model pro MySQL Workbench je `docs/foodly.mwb` a jeho obrázek `docs/foodly-er-diagram.png`.

![ER diagram](foodly-er-diagram.png)

**Proč jsou alergeny u suroviny, a ne u receptu:** alergen je vlastnost suroviny. Když ho zapíšu jen jednou u suroviny, nemůže se stát, že recept s arašídovým máslem zapomenu označit. Alergeny receptu se dopočítají z jeho surovin.

**Uložení dat.** Podle analýzy je první verze bez registrace a funguje offline:

| Data | Kde | Formát |
|---|---|---|
| Katalog surovin a receptů | přibalený v aplikaci (`src/data/catalog.ts`), později stahovaný JSON | JSON |
| Nastavení | v telefonu, AsyncStorage, klíč `foodly.settings.v1` | JSON |
| Swipy, jídelníček, nákupní seznam | v telefonu, AsyncStorage (další klíče) | JSON |

AsyncStorage (úložiště klíč–hodnota v telefonu) stačí, protože data má jen jeden uživatel a je jich málo (stovky záznamů). Databázi (SQLite) bude mít smysl nasadit, až katalog naroste na tisíce receptů. Číslo `v1` v klíči umožní data převést, kdyby se struktura v budoucnu změnila. Při načtení se chybějící položky doplní výchozí hodnotou, takže nová verze aplikace se starými daty nespadne.

Ukázka uloženého receptu:

```json
{
  "id": "kuskus-zelenina",
  "title": "Kuskus se zeleninou",
  "video": { "platform": "tiktok", "url": "<odkaz na video>", "creator": "@autor" },
  "mealTypes": ["lunch", "dinner"],
  "diets": ["vegetarian", "vegan", "pescatarian"],
  "prepMinutes": 25,
  "difficulty": "easy",
  "baseServings": 2,
  "kcalPerServing": 420,
  "ingredients": [
    { "ingredientId": "kuskus", "amount": 150, "unit": "g" },
    { "ingredientId": "cuketa", "amount": 200, "unit": "g" }
  ],
  "steps": ["Kuskus zalij horkou vodou.", "Zeleninu nakrájej a orestuj na oleji."]
}
```

### 1.2 Způsob získávání a využívání receptů

**Porovnání možností**

| Možnost | Výhody | Nevýhody |
|---|---|---|
| Veřejné API receptů (TheMealDB, Spoonacular) | hotová data | anglicky, bez krátkých videí, placené limity |
| Automatické stahování z TikToku / Instagramu (scraping) | hodně obsahu | porušuje podmínky platforem, často se rozbije, chybí strukturovaná data (suroviny a množství) |
| Vlastní videa | plná kontrola | nereálné natočit pro ročníkový projekt |
| **Kurátorovaný katalog: odkaz na existující video + vlastní strukturovaná data** | videa z TikToku / reels, data v češtině a ve stejném formátu, funguje i offline | katalog je potřeba ručně plnit |

**Zvolené řešení: kurátorovaný katalog.**

Postup přidání receptu do katalogu:

1. Vyberu krátké video s receptem na TikToku, Instagramu nebo YouTube Shorts.
2. Uložím odkaz a autora videa (`VideoSource`).
3. Ručně zapíšu suroviny s množstvím, postup, čas a obtížnost. Návrh může vytvořit AI z popisku nebo přepisu videa. Vždy ho ale zkontroluji, protože množství surovin musí sedět kvůli nákupnímu seznamu.
4. Suroviny napojím na číselník surovin (doplním alergeny a kategorii).
5. Recept přidám do JSON katalogu, který je součástí aplikace.

Video se do aplikace jen **vkládá přes oficiální vkládací přehrávač platformy** (embed, u TikToku přes veřejné oEmbed). Nestahuje se ani nekopíruje a u videa je vždy uveden autor s odkazem na originál. Tím se respektují autorská práva i podmínky platforem.

**Využití receptů v aplikaci**

```mermaid
flowchart LR
    K[Katalog receptů] --> F{Filtr podle nastavení}
    F --> FEED[Feed videí]
    FEED -- swipe doprava --> L[Uložené recepty]
    FEED -- swipe doleva --> S[Přeskočeno, už se neukáže]
    L --> P[Sestavení jídelníčku]
    P --> N[Nákupní seznam]
```

1. **Filtr.** Do feedu jdou jen recepty, které projdou preferencemi a omezeními uživatele (`matchesPreferences` v `src/data/filter.ts`): způsob stravování, alergeny, vyloučené suroviny, maximální doba přípravy a obtížnost.
2. **Feed.** Videa se zobrazují přes celou obrazovku jedno po druhém. Swipe doprava = uložit, doleva = přeskočit. Každý swipe se uloží jako `SwipeDecision`.
3. **Jídelníček.** Z uložených receptů se sestaví plán podle parametrů jídelníčku (počet dní, jídla za den, porce, opakování, zbytky, kalorie).
4. **Nákupní seznam.** Suroviny z naplánovaných receptů se přepočítají na zvolený počet porcí a stejné suroviny se stejnou jednotkou se sečtou.

Video potřebuje internet. Data receptu (suroviny, postup) jsou ale v telefonu, takže uložený recept, jídelníček a nákupní seznam fungují i offline.

---

## 2. Uživatelské nastavení

Nastavení je na jedné obrazovce „Moje preference“ (`src/screens/SettingsScreen.tsx`). Ukládá se tlačítkem do telefonu. Během úprav obrazovka živě ukazuje, kolik receptů z katalogu nastavení odpovídá, takže uživatel hned vidí dopad omezení.

### 2.1 Preference a omezení (ovlivňují, co se objeví ve feedu)

| Nastavení | Hodnoty | Výchozí |
|---|---|---|
| Způsob stravování | bez omezení, vegetariánské, veganské, pescetariánské | bez omezení |
| Alergeny | 14 alergenů povinně značených v EU (lepek, vejce, mléko, arašídy …) | žádné |
| Vyloučené suroviny | volný text, např. „houby“. Hledá se bez ohledu na velikost písmen a diakritiku. | žádné |
| Maximální doba přípravy | 15, 30, 45, 60 minut, bez limitu | 30 minut |
| Maximální obtížnost | snadné, střední, náročné | náročné (bez omezení) |

### 2.2 Parametry pro sestavení jídelníčku

| Nastavení | Hodnoty | Výchozí |
|---|---|---|
| Počet porcí | 1–10 (velikost domácnosti) | 2 |
| Jídla, která plánovat | snídaně, oběd, večeře, svačina (alespoň jedno) | snídaně, oběd, večeře |
| Počet dní | 1–7 | 7 |
| Plán začíná | Po–Ne | pondělí |
| Stejný recept max. | 1–3× za týden | 2× |
| Vařit na dva dny | večeře navařit dvojnásob a sníst další den k obědu | vypnuto |
| Denní cíl kalorií | 800–5000 kcal, nebo bez cíle | bez cíle |
