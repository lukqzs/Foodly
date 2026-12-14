-- Foodly: datový model (cíl 1.1) jako MySQL schéma
-- Diagram: MySQL Workbench → File → Import → Reverse Engineer MySQL Create Script… → tento soubor
-- Odpovídá typům v src/data/types.ts. V aplikaci se data ukládají jako JSON v telefonu,
-- toto je stejná struktura zapsaná relačně.

DROP SCHEMA IF EXISTS foodly;
CREATE SCHEMA foodly DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_czech_ci;
USE foodly;

-- ===== Katalog (stejný pro všechny, jen pro čtení) =====

CREATE TABLE allergen (
  id   VARCHAR(20) NOT NULL,
  name VARCHAR(50) NOT NULL,
  PRIMARY KEY (id)
) COMMENT = '14 alergenů povinně značených v EU';

CREATE TABLE ingredient (
  id       VARCHAR(50)  NOT NULL,
  name     VARCHAR(100) NOT NULL,
  category ENUM('zelenina','ovoce','maso a ryby','mléčné','trvanlivé','ostatní') NOT NULL,
  PRIMARY KEY (id)
) COMMENT = 'Číselník surovin, umožňuje sčítat suroviny v nákupním seznamu';

CREATE TABLE ingredient_allergen (
  ingredient_id VARCHAR(50) NOT NULL,
  allergen_id   VARCHAR(20) NOT NULL,
  PRIMARY KEY (ingredient_id, allergen_id),
  CONSTRAINT fk_ia_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredient (id) ON DELETE CASCADE,
  CONSTRAINT fk_ia_allergen   FOREIGN KEY (allergen_id)   REFERENCES allergen (id)
);

CREATE TABLE recipe (
  id               VARCHAR(50)  NOT NULL,
  title            VARCHAR(150) NOT NULL,
  prep_minutes     SMALLINT UNSIGNED NOT NULL,
  difficulty       ENUM('easy','medium','hard') NOT NULL,
  base_servings    TINYINT UNSIGNED NOT NULL,
  kcal_per_serving SMALLINT UNSIGNED NULL,
  PRIMARY KEY (id)
);

CREATE TABLE video_source (
  recipe_id VARCHAR(50)  NOT NULL,
  platform  ENUM('tiktok','instagram','youtube') NOT NULL,
  url       VARCHAR(500) NOT NULL,
  creator   VARCHAR(100) NOT NULL COMMENT 'účet autora, vždy zobrazen u videa',
  PRIMARY KEY (recipe_id),
  CONSTRAINT fk_video_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id) ON DELETE CASCADE
) COMMENT = 'Krátké video, ze kterého recept pochází (1 : 0..1)';

CREATE TABLE recipe_ingredient (
  recipe_id     VARCHAR(50) NOT NULL,
  ingredient_id VARCHAR(50) NOT NULL,
  amount        DECIMAL(8,2) NOT NULL COMMENT 'pro recipe.base_servings porcí',
  unit          ENUM('g','ml','ks','lžíce','lžička') NOT NULL,
  PRIMARY KEY (recipe_id, ingredient_id),
  CONSTRAINT fk_ri_recipe     FOREIGN KEY (recipe_id)     REFERENCES recipe (id) ON DELETE CASCADE,
  CONSTRAINT fk_ri_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredient (id)
);

CREATE TABLE recipe_step (
  recipe_id VARCHAR(50) NOT NULL,
  step_no   TINYINT UNSIGNED NOT NULL,
  text      VARCHAR(500) NOT NULL,
  PRIMARY KEY (recipe_id, step_no),
  CONSTRAINT fk_step_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id) ON DELETE CASCADE
);

CREATE TABLE recipe_meal_type (
  recipe_id VARCHAR(50) NOT NULL,
  meal_type ENUM('breakfast','lunch','dinner','snack') NOT NULL,
  PRIMARY KEY (recipe_id, meal_type),
  CONSTRAINT fk_rmt_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id) ON DELETE CASCADE
);

CREATE TABLE recipe_diet (
  recipe_id VARCHAR(50) NOT NULL,
  diet      ENUM('vegetarian','vegan','pescatarian') NOT NULL,
  PRIMARY KEY (recipe_id, diet),
  CONSTRAINT fk_rd_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id) ON DELETE CASCADE
) COMMENT = 'Stravování, kterým recept vyhovuje';

-- ===== Uživatelská data (v telefonu, jeden uživatel) =====

CREATE TABLE swipe_decision (
  recipe_id  VARCHAR(50) NOT NULL,
  decision   ENUM('like','skip') NOT NULL COMMENT 'like = uložený recept',
  times_per_week TINYINT UNSIGNED NULL COMMENT 'jen u like: kolikrát zařadit do plánu',
  decided_at DATETIME NOT NULL,
  PRIMARY KEY (recipe_id),
  CONSTRAINT fk_swipe_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id) ON DELETE CASCADE
) COMMENT = 'Výsledek swipu ve feedu';

CREATE TABLE meal_plan_entry (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_date DATE NOT NULL,
  meal_type ENUM('breakfast','lunch','dinner','snack') NOT NULL,
  recipe_id VARCHAR(50) NOT NULL,
  servings  TINYINT UNSIGNED NOT NULL,
  leftover  BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'oběd ze včerejší večeře',
  PRIMARY KEY (id),
  UNIQUE KEY uq_plan_slot (plan_date, meal_type),
  CONSTRAINT fk_plan_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id)
) COMMENT = 'Jedno políčko jídelníčku, např. pondělí – oběd';

CREATE TABLE shopping_item (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ingredient_id VARCHAR(50) NULL COMMENT 'NULL = vlastní položka',
  name          VARCHAR(100) NOT NULL,
  amount        DECIMAL(8,2) NOT NULL,
  unit          ENUM('g','ml','ks','lžíce','lžička') NOT NULL,
  checked       BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id),
  CONSTRAINT fk_shop_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredient (id) ON DELETE SET NULL
);

-- ===== Nastavení (cíl 2) =====

CREATE TABLE user_settings (
  id                   TINYINT UNSIGNED NOT NULL DEFAULT 1,
  -- 2.1 preference a omezení
  diet                 ENUM('none','vegetarian','vegan','pescatarian') NOT NULL DEFAULT 'none',
  max_prep_minutes     SMALLINT UNSIGNED NULL DEFAULT 30 COMMENT 'NULL = bez limitu',
  max_difficulty       ENUM('easy','medium','hard') NOT NULL DEFAULT 'hard',
  -- 2.2 parametry jídelníčku
  servings             TINYINT UNSIGNED NOT NULL DEFAULT 2,
  days                 TINYINT UNSIGNED NOT NULL DEFAULT 7,
  start_day            TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '0 = pondělí … 6 = neděle',
  max_repeats_per_week TINYINT UNSIGNED NOT NULL DEFAULT 2,
  leftovers            BOOLEAN NOT NULL DEFAULT FALSE,
  daily_kcal           SMALLINT UNSIGNED NULL COMMENT 'NULL = bez cíle',
  PRIMARY KEY (id),
  CONSTRAINT chk_single_row CHECK (id = 1),
  CONSTRAINT chk_servings   CHECK (servings BETWEEN 1 AND 10),
  CONSTRAINT chk_days       CHECK (days BETWEEN 1 AND 7),
  CONSTRAINT chk_start_day  CHECK (start_day BETWEEN 0 AND 6),
  CONSTRAINT chk_repeats    CHECK (max_repeats_per_week BETWEEN 1 AND 3),
  CONSTRAINT chk_kcal       CHECK (daily_kcal IS NULL OR daily_kcal BETWEEN 800 AND 5000)
) COMMENT = 'Jediný řádek: nastavení uživatele';

CREATE TABLE settings_allergen (
  settings_id TINYINT UNSIGNED NOT NULL,
  allergen_id VARCHAR(20) NOT NULL,
  PRIMARY KEY (settings_id, allergen_id),
  CONSTRAINT fk_sa_settings FOREIGN KEY (settings_id) REFERENCES user_settings (id) ON DELETE CASCADE,
  CONSTRAINT fk_sa_allergen FOREIGN KEY (allergen_id) REFERENCES allergen (id)
) COMMENT = '2.1 alergeny, kterým se uživatel vyhýbá';

CREATE TABLE settings_excluded_ingredient (
  settings_id TINYINT UNSIGNED NOT NULL,
  term        VARCHAR(100) NOT NULL COMMENT 'volný text, např. houby',
  PRIMARY KEY (settings_id, term),
  CONSTRAINT fk_sei_settings FOREIGN KEY (settings_id) REFERENCES user_settings (id) ON DELETE CASCADE
) COMMENT = '2.1 vyloučené suroviny';

CREATE TABLE settings_meal_type (
  settings_id TINYINT UNSIGNED NOT NULL,
  meal_type   ENUM('breakfast','lunch','dinner','snack') NOT NULL,
  PRIMARY KEY (settings_id, meal_type),
  CONSTRAINT fk_smt_settings FOREIGN KEY (settings_id) REFERENCES user_settings (id) ON DELETE CASCADE
) COMMENT = '2.2 jídla, která plánovat';
