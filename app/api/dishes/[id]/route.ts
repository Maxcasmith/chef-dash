import { NextRequest, NextResponse } from "next/server";
import { dishRepository } from "@/lib/repositories/dishRepository";
import { z } from "zod";

//Could use CQRS or SOLID here

const ingredientSchema = z.object({
  id: z.number().int().positive(),
  ingredientAmount: z.number().int().min(0).max(100),
});

const updateDishSchema = z.object({
  chefId: z.number().int().positive(),
  ingredients: z
    .array(ingredientSchema)
    .min(1, "At least one ingredient is required")
    .refine(
      (ings) => ings.reduce((sum, i) => sum + i.ingredientAmount, 0) === 100,
      "Ingredient amounts must total 100%",
    ),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const dishId = Number(id);

  if (isNaN(dishId)) {
    return NextResponse.json({ error: "Invalid dish id" }, { status: 400 });
  }

  const body = await req.json();

  const result = updateDishSchema.safeParse(body);
  if (!result.success) {
    const { fieldErrors } = result.error.flatten();
    return NextResponse.json({ errors: fieldErrors }, { status: 422 });
  }

  const { chefId, ingredients } = result.data;

  try {
    const dish = await dishRepository.updateIngredients(
      dishId,
      chefId,
      ingredients,
    );

    if (!dish) {
      return NextResponse.json(
        { error: "Dish not found or does not belong to chef" },
        { status: 404 },
      );
    }

    return NextResponse.json(dish);
  } catch (err) {
    console.error(`PUT /api/dishes/${dishId}`, err);
    return NextResponse.json(
      { error: "Failed to update dish" },
      { status: 500 },
    );
  }
}
