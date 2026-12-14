import type { Ingredient, Recipe } from './types';

// shortcut: ukázkový katalog přibalený k aplikaci; videa (Recipe.video) se doplní při kurátorství reálných reels/TikToků (viz docs/datovy-navrh.md, část 1.2)

const ingredientList: Ingredient[] = [
  { id: 'kuskus', name: 'Kuskus', category: 'trvanlivé', allergens: ['gluten'] },
  { id: 'cuketa', name: 'Cuketa', category: 'zelenina', allergens: [] },
  { id: 'rajcata', name: 'Rajčata', category: 'zelenina', allergens: [] },
  { id: 'olej', name: 'Olivový olej', category: 'trvanlivé', allergens: [] },
  { id: 'testoviny', name: 'Těstoviny', category: 'trvanlivé', allergens: ['gluten', 'eggs'] },
  { id: 'parmazan', name: 'Parmazán', category: 'mléčné', allergens: ['milk'] },
  { id: 'cesnek', name: 'Česnek', category: 'zelenina', allergens: [] },
  { id: 'vlocky', name: 'Ovesné vločky', category: 'trvanlivé', allergens: ['gluten'] },
  { id: 'mleko', name: 'Mléko', category: 'mléčné', allergens: ['milk'] },
  { id: 'banan', name: 'Banán', category: 'ovoce', allergens: [] },
  { id: 'arasidy', name: 'Arašídové máslo', category: 'trvanlivé', allergens: ['peanuts'] },
  { id: 'kure', name: 'Kuřecí prsa', category: 'maso a ryby', allergens: [] },
  { id: 'kari', name: 'Kari koření', category: 'trvanlivé', allergens: [] },
  { id: 'kokos', name: 'Kokosové mléko', category: 'trvanlivé', allergens: [] },
  { id: 'ryze', name: 'Rýže', category: 'trvanlivé', allergens: [] },
  { id: 'losos', name: 'Losos', category: 'maso a ryby', allergens: ['fish'] },
  { id: 'brambory', name: 'Brambory', category: 'zelenina', allergens: [] },
  { id: 'cocka', name: 'Červená čočka', category: 'trvanlivé', allergens: [] },
  { id: 'cibule', name: 'Cibule', category: 'zelenina', allergens: [] },
  { id: 'vejce', name: 'Vejce', category: 'mléčné', allergens: ['eggs'] },
  { id: 'paprika', name: 'Paprika', category: 'zelenina', allergens: [] },
  { id: 'tofu', name: 'Tofu', category: 'ostatní', allergens: ['soy'] },
  { id: 'sojovka', name: 'Sójová omáčka', category: 'trvanlivé', allergens: ['soy', 'gluten'] },
  { id: 'zampiony', name: 'Žampiony', category: 'zelenina', allergens: [] },
  { id: 'mouka', name: 'Hladká mouka', category: 'trvanlivé', allergens: ['gluten'] },
  { id: 'hovezi', name: 'Hovězí kližka', category: 'maso a ryby', allergens: [] },
];

export const INGREDIENTS: Record<string, Ingredient> = Object.fromEntries(ingredientList.map((i) => [i.id, i]));

export const RECIPES: Recipe[] = [
  {
    id: 'kuskus-zelenina', title: 'Kuskus se zeleninou', mealTypes: ['lunch', 'dinner'],
    diets: ['vegetarian', 'vegan', 'pescatarian'], prepMinutes: 25, difficulty: 'easy', baseServings: 2, kcalPerServing: 420,
    ingredients: [
      { ingredientId: 'kuskus', amount: 150, unit: 'g' }, { ingredientId: 'cuketa', amount: 200, unit: 'g' },
      { ingredientId: 'rajcata', amount: 200, unit: 'g' }, { ingredientId: 'olej', amount: 15, unit: 'ml' },
    ],
    steps: ['Kuskus zalij horkou vodou.', 'Zeleninu nakrájej a orestuj na oleji.', 'Promíchej, dochuť a podávej.'],
  },
  {
    id: 'rajcatove-testoviny', title: 'Rajčatové těstoviny', mealTypes: ['lunch', 'dinner'],
    diets: ['vegetarian', 'pescatarian'], prepMinutes: 20, difficulty: 'easy', baseServings: 2, kcalPerServing: 560,
    ingredients: [
      { ingredientId: 'testoviny', amount: 200, unit: 'g' }, { ingredientId: 'rajcata', amount: 400, unit: 'g' },
      { ingredientId: 'cesnek', amount: 2, unit: 'ks' }, { ingredientId: 'parmazan', amount: 30, unit: 'g' },
    ],
    steps: ['Uvař těstoviny.', 'Na oleji orestuj česnek, přidej rajčata a provař.', 'Smíchej s těstovinami a posyp parmazánem.'],
  },
  {
    id: 'ovesna-kase', title: 'Ovesná kaše', mealTypes: ['breakfast'],
    diets: ['vegetarian', 'pescatarian'], prepMinutes: 10, difficulty: 'easy', baseServings: 1, kcalPerServing: 380,
    ingredients: [
      { ingredientId: 'vlocky', amount: 50, unit: 'g' }, { ingredientId: 'mleko', amount: 200, unit: 'ml' },
      { ingredientId: 'banan', amount: 1, unit: 'ks' }, { ingredientId: 'arasidy', amount: 1, unit: 'lžíce' },
    ],
    steps: ['Vločky povař v mléce 5 minut.', 'Navrch dej nakrájený banán a arašídové máslo.'],
  },
  {
    id: 'kureci-kari', title: 'Kuřecí kari s rýží', mealTypes: ['lunch', 'dinner'],
    diets: [], prepMinutes: 35, difficulty: 'medium', baseServings: 2, kcalPerServing: 650,
    ingredients: [
      { ingredientId: 'kure', amount: 300, unit: 'g' }, { ingredientId: 'kari', amount: 2, unit: 'lžička' },
      { ingredientId: 'kokos', amount: 200, unit: 'ml' }, { ingredientId: 'ryze', amount: 150, unit: 'g' },
      { ingredientId: 'cibule', amount: 1, unit: 'ks' },
    ],
    steps: ['Uvař rýži.', 'Orestuj cibuli a kuřecí kousky.', 'Přidej kari a kokosové mléko, nech 15 minut dusit.'],
  },
  {
    id: 'losos-brambory', title: 'Pečený losos s bramborem', mealTypes: ['lunch', 'dinner'],
    diets: ['pescatarian'], prepMinutes: 40, difficulty: 'medium', baseServings: 2, kcalPerServing: 590,
    ingredients: [
      { ingredientId: 'losos', amount: 300, unit: 'g' }, { ingredientId: 'brambory', amount: 500, unit: 'g' },
      { ingredientId: 'olej', amount: 20, unit: 'ml' }, { ingredientId: 'cesnek', amount: 1, unit: 'ks' },
    ],
    steps: ['Brambory nakrájej a peč 20 minut na 200 °C.', 'Přidej lososa s česnekem a peč dalších 15 minut.'],
  },
  {
    id: 'cockova-polevka', title: 'Krémová čočková polévka', mealTypes: ['lunch', 'dinner'],
    diets: ['vegetarian', 'vegan', 'pescatarian'], prepMinutes: 30, difficulty: 'easy', baseServings: 4, kcalPerServing: 310,
    ingredients: [
      { ingredientId: 'cocka', amount: 250, unit: 'g' }, { ingredientId: 'cibule', amount: 1, unit: 'ks' },
      { ingredientId: 'kokos', amount: 200, unit: 'ml' }, { ingredientId: 'kari', amount: 1, unit: 'lžička' },
    ],
    steps: ['Orestuj cibuli s kari.', 'Přidej čočku a 1 l vody, vař 20 minut.', 'Vmíchej kokosové mléko a rozmixuj.'],
  },
  {
    id: 'shakshuka', title: 'Shakshuka', mealTypes: ['breakfast', 'dinner'],
    diets: ['vegetarian', 'pescatarian'], prepMinutes: 25, difficulty: 'easy', baseServings: 2, kcalPerServing: 340,
    ingredients: [
      { ingredientId: 'vejce', amount: 4, unit: 'ks' }, { ingredientId: 'rajcata', amount: 400, unit: 'g' },
      { ingredientId: 'paprika', amount: 1, unit: 'ks' }, { ingredientId: 'cibule', amount: 1, unit: 'ks' },
    ],
    steps: ['Orestuj cibuli a papriku.', 'Přidej rajčata a provař.', 'Udělej důlky, vyklepni vejce a nech pod pokličkou dusit.'],
  },
  {
    id: 'tofu-wok', title: 'Tofu se zeleninou z woku', mealTypes: ['lunch', 'dinner'],
    diets: ['vegetarian', 'vegan', 'pescatarian'], prepMinutes: 20, difficulty: 'medium', baseServings: 2, kcalPerServing: 450,
    ingredients: [
      { ingredientId: 'tofu', amount: 250, unit: 'g' }, { ingredientId: 'paprika', amount: 1, unit: 'ks' },
      { ingredientId: 'zampiony', amount: 150, unit: 'g' }, { ingredientId: 'sojovka', amount: 2, unit: 'lžíce' },
      { ingredientId: 'ryze', amount: 150, unit: 'g' },
    ],
    steps: ['Uvař rýži.', 'Tofu opeč dozlatova.', 'Přidej zeleninu, sójovou omáčku a krátce orestuj.'],
  },
  {
    id: 'palacinky', title: 'Palačinky', mealTypes: ['breakfast', 'snack'],
    diets: ['vegetarian', 'pescatarian'], prepMinutes: 30, difficulty: 'medium', baseServings: 2, kcalPerServing: 410,
    ingredients: [
      { ingredientId: 'mouka', amount: 150, unit: 'g' }, { ingredientId: 'mleko', amount: 300, unit: 'ml' },
      { ingredientId: 'vejce', amount: 2, unit: 'ks' },
    ],
    steps: ['Vyšlehej těsto z mouky, mléka a vajec.', 'Peč tenké palačinky na rozpálené pánvi.'],
  },
  {
    id: 'hovezi-gulas', title: 'Hovězí guláš', mealTypes: ['lunch', 'dinner'],
    diets: [], prepMinutes: 120, difficulty: 'hard', baseServings: 4, kcalPerServing: 520,
    ingredients: [
      { ingredientId: 'hovezi', amount: 800, unit: 'g' }, { ingredientId: 'cibule', amount: 3, unit: 'ks' }, { ingredientId: 'paprika', amount: 1, unit: 'ks' },
      { ingredientId: 'cesnek', amount: 3, unit: 'ks' }, { ingredientId: 'mouka', amount: 1, unit: 'lžíce' },
    ],
    steps: ['Cibuli pomalu osmahni dozlatova.', 'Přidej maso a papriku, zalij vodou.', 'Nech 2 hodiny dusit, zahusti a dochuť.'],
  },
];
