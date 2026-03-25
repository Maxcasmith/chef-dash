INSERT INTO chefs (name) VALUES
  ('Gordon Ramsay'),
  ('Julia Child');

INSERT INTO ingredients (name) VALUES
  ('Salt'),
  ('Black pepper'),
  ('Olive oil'),
  ('Garlic'),
  ('Butter'),
  ('Flour'),
  ('Onion'),
  ('Thyme'),
  ('Bay leaf'),
  ('Red wine');

INSERT INTO dishes (chef_id, name, version_number) VALUES
  (1, 'Beef bourguignon', 1),
  (1, 'Coq au vin', 1),
  (1, 'French onion soup', 1);

INSERT INTO dish_ingredients (dish_id, ingredient_id, ingredient_amount) VALUES
  (1, 1, 5.00),
  (1, 2, 5.00),
  (1, 3, 10.00),
  (1, 4, 10.00),
  (1, 10, 40.00),
  (1, 8, 10.00),
  (1, 9, 10.00),
  (1, 7, 10.00);
