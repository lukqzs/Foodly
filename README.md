# Foodly

Mobile application for meal planning, recipe selection and shopping list generation.

Mobilní aplikace (Expo / React Native + TypeScript) pro plánování jídel. Recepty se získávají swipováním krátkých videí.

Hotovo:
- listopad: návrh dat (`docs/datovy-navrh.md`) a uživatelské nastavení
- prosinec: sestavení jídelníčku a výběr receptů swipováním (`docs/jidelnicek-a-vyber.md`)

## Spuštění

```bash
npm install
npm run web      # v prohlížeči
npm start        # na telefonu: naskenuj QR kód v aplikaci Expo Go
npm test         # testy filtru receptů a sestavení jídelníčku
npm run typecheck
npx expo lint
```

## Kde co je

| Soubor | Obsah |
|---|---|
| `docs/datovy-navrh.md` | Cíl 1: struktura dat, způsob získávání receptů; popis nastavení |
| `src/data/types.ts` | Datový model (recept, surovina, swipe, jídelníček, nákup, nastavení) |
| `src/data/catalog.ts` | Ukázkový katalog surovin a receptů |
| `src/data/filter.ts` | Filtr receptů podle preferencí a omezení |
| `src/data/settings.ts` | Načtení a uložení nastavení do telefonu |
| `src/screens/SettingsScreen.tsx` | Obrazovka „Moje preference“ (nastavení) |
| `docs/jidelnicek-a-vyber.md` | Prosinec: popis sestavení jídelníčku a výběru receptů |
| `src/data/planner.ts` | Výběr vhodných jídel a sestavení plánu (+ `planner.test.ts`) |
| `src/data/store.ts` | Uložení swipů a jídelníčku do telefonu |
| `src/app/` | Navigace: 4 záložky (Recepty, Výběr, Jídelníček, Nastavení) |
| `src/screens/FeedScreen.tsx` | Swipování receptů |
| `src/screens/SelectionScreen.tsx` | Úprava výběru a vytvoření plánu |
| `src/screens/PlanScreen.tsx` | Hotový jídelníček po dnech |
| `src/ui.tsx` | Sdílené barvy a prvky (karta, stepper, tlačítko) |
