import pool from "../db/client";
import type { IDishEntity } from "../entities/dish";
import type { IIngredientEntity } from "../entities/ingredient";

interface RawIngredient {
  id: number;
  name: string;
  ingredientAmount: number;
}

interface RawDishRow {
  id: number;
  chef_id: number;
  name: string;
  version_number: number;
  ingredients: RawIngredient[];
}

export const dishRepository = {
  async findAllByChefId(chefId: number): Promise<IDishEntity[]> {
    const { rows } = await pool.query(
      `SELECT 
        d.id,
        d.chef_id,
        d.name,
        d.version_number,
        COALESCE(
          json_agg(
            json_build_object(
              'id', i.id,
              'name', i.name,
              'ingredientAmount', di.ingredient_amount
            )
          ) FILTER (WHERE i.id IS NOT NULL),
          '[]'
        ) AS ingredients
      FROM dishes d
      LEFT JOIN dish_ingredients di ON di.dish_id = d.id
      LEFT JOIN ingredients i ON i.id = di.ingredient_id
      WHERE d.chef_id = $1
      GROUP BY d.id`,
      [chefId],
    );

    return rows.map(mapDish);
  },

  async findByIdAndChefId(
    dishId: number,
    chefId: number,
  ): Promise<IDishEntity | null> {
    const { rows } = await pool.query(
      `SELECT 
        d.id,
        d.chef_id,
        d.name,
        d.version_number,
        COALESCE(
          json_agg(
            json_build_object(
              'id', i.id,
              'name', i.name,
              'ingredientAmount', di.ingredient_amount
            )
          ) FILTER (WHERE i.id IS NOT NULL),
          '[]'
        ) AS ingredients
      FROM dishes d
      LEFT JOIN dish_ingredients di ON di.dish_id = d.id
      LEFT JOIN ingredients i ON i.id = di.ingredient_id
      WHERE d.id = $1 AND d.chef_id = $2
      GROUP BY d.id`,
      [dishId, chefId],
    );

    return rows[0] ? mapDish(rows[0]) : null;
  },

  async create(
    chefId: number,
    name: string,
    ingredients: Pick<IIngredientEntity, "id" | "ingredientAmount">[],
  ): Promise<IDishEntity> {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const {
        rows: [dish],
      } = await client.query(
        `INSERT INTO dishes (chef_id, name, version_number) 
         VALUES ($1, $2, 1) 
         RETURNING *`,
        [chefId, name],
      );

      if (ingredients.length > 0) {
        await Promise.all(
          ingredients.map(({ id, ingredientAmount }) =>
            client.query(
              `INSERT INTO dish_ingredients (dish_id, ingredient_id, ingredient_amount) 
               VALUES ($1, $2, $3)`,
              [dish.id, id, ingredientAmount],
            ),
          ),
        );
      }

      await client.query("COMMIT");

      return this.findByIdAndChefId(dish.id, chefId) as Promise<IDishEntity>;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async updateIngredients(
    dishId: number,
    chefId: number,
    ingredients: Pick<IIngredientEntity, "id" | "ingredientAmount">[],
  ): Promise<IDishEntity | null> {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const { rows } = await client.query(
        `SELECT id FROM dishes WHERE id = $1 AND chef_id = $2`,
        [dishId, chefId],
      );

      if (!rows[0]) {
        await client.query("ROLLBACK");
        return null;
      }

      await client.query(`DELETE FROM dish_ingredients WHERE dish_id = $1`, [
        dishId,
      ]);

      if (ingredients.length > 0) {
        await Promise.all(
          ingredients.map(({ id, ingredientAmount }) =>
            client.query(
              `INSERT INTO dish_ingredients (dish_id, ingredient_id, ingredient_amount) 
               VALUES ($1, $2, $3)`,
              [dishId, id, ingredientAmount],
            ),
          ),
        );
      }

      await client.query(
        `UPDATE dishes SET version_number = version_number + 1 WHERE id = $1`,
        [dishId],
      );

      await client.query("COMMIT");

      return this.findByIdAndChefId(dishId, chefId);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },
};

function mapDish(row: RawDishRow): IDishEntity {
  return {
    id: row.id,
    chefId: row.chef_id,
    name: row.name,
    versionNumber: row.version_number,
    ingredients: row.ingredients.map((i: RawIngredient) => ({
      id: i.id,
      name: i.name,
      ingredientAmount: i.ingredientAmount,
    })),
  };
}
