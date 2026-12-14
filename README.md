# Foodly

Mobile application for meal planning, recipe selection and shopping list generation.

Mobilní aplikace (Expo / React Native + TypeScript) pro plánování jídel. Recepty se získávají swipováním krátkých videí.

Hotovo: cíl 1 (návrh dat, `docs/datovy-navrh.md`) a cíl 2 (obrazovka nastavení).

## Spuštění

```bash
npm install
npm run web      # v prohlížeči
npm start        # na telefonu: naskenuj QR kód v aplikaci Expo Go
npm test         # testy filtru receptů
npm run typecheck
```

## Kde co je

| Soubor | Obsah |
|---|---|
| `docs/datovy-navrh.md` | Cíl 1: struktura dat, způsob získávání receptů; popis nastavení |
| `src/data/types.ts` | Datový model (recept, surovina, swipe, jídelníček, nákup, nastavení) |
| `src/data/catalog.ts` | Ukázkový katalog surovin a receptů |
| `src/data/filter.ts` | Filtr receptů podle preferencí a omezení |
| `src/data/settings.ts` | Načtení a uložení nastavení do telefonu |
| `src/screens/SettingsScreen.tsx` | Cíl 2: obrazovka „Moje preference“ |
