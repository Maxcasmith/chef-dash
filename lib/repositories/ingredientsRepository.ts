import pool from "../db/client";
import type { IIngredientEntity } from "../entities/ingredient";

interface RawIngredientRow {
  id: number;
  name: string;
}

export const ingredientRepository = {
  async findAll(): Promise<IIngredientEntity[]> {
    const { rows } = await pool.query(
      `SELECT id, name FROM ingredients ORDER BY name ASC`,
    );

    return rows.map(mapIngredient);
  },

  async findById(id: number): Promise<IIngredientEntity | null> {
    const { rows } = await pool.query(
      `SELECT id, name FROM ingredients WHERE id = $1`,
      [id],
    );

    return rows[0] ? mapIngredient(rows[0]) : null;
  },
};

function mapIngredient(row: RawIngredientRow): IIngredientEntity {
  return { id: row.id, name: row.name, ingredientAmount: 0 };
}
