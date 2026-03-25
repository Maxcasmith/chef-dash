import { NextRequest, NextResponse } from "next/server";
import { dishRepository } from "@/lib/repositories/dishRepository";
import { z } from "zod";

const ingredientSchema = z.object({
  id: z.number().int().positive(),
  ingredientAmount: z.number().int().min(0).max(100),
});

const createDishSchema = z.object({
  chefId: z.number().int().positive(),
  name: z.string().min(1, "Name is required").max(100, "Name must be 100 characters or fewer"),
  ingredients: z
    .array(ingredientSchema)
    .min(1, "At least one ingredient is required")
    .refine(
      (ings) => ings.reduce((sum, i) => sum + i.ingredientAmount, 0) === 100,
      "Ingredient amounts must total 100%",
    ),
});

export async function GET(req: NextRequest) {
  const chefId = req.nextUrl.searchParams.get("chefId");

  if (!chefId || isNaN(Number(chefId))) {
    return NextResponse.json(
      { error: "Missing or invalid chefId" },
      { status: 400 },
    );
  }

  try {
    const dishes = await dishRepository.findAllByChefId(Number(chefId));
    return NextResponse.json(dishes);
  } catch (err) {
    console.error("GET /api/dishes", err);
    return NextResponse.json(
      { error: "Failed to fetch dishes" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const result = createDishSchema.safeParse(body);
  if (!result.success) {
    const { fieldErrors } = result.error.flatten();
    return NextResponse.json({ errors: fieldErrors }, { status: 422 });
  }

  const { chefId, name, ingredients } = result.data;

  try {
    const dish = await dishRepository.create(chefId, name, ingredients);
    return NextResponse.json(dish, { status: 201 });
  } catch (err) {
    console.error("POST /api/dishes", err);
    return NextResponse.json(
      { error: "Failed to create dish" },
      { status: 500 },
    );
  }
}
