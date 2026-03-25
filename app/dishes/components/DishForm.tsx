"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import api from "@/app/frontend/api/client";
import { Form } from "@/app/frontend/components/Form/Form";
import { Input } from "@/app/frontend/components/Input/Input";
import { Submit } from "@/app/frontend/components/Button/Submit/Submit";
import type { IDishEntity } from "@/lib/entities/dish";
import type { IIngredientEntity } from "@/lib/entities/ingredient";
import { IngredientBuilder } from "./IngredientBuilder";

const CHEF_ID = 1;

interface IDishFormProps {
  dish?: IDishEntity;
  availableIngredients: IIngredientEntity[];
}

const ingredientSchema = z.array(
  z.object({ id: z.number().min(1), ingredientAmount: z.number() }),
);

const createSchema = z.object({
  name: z.string().min(1, "Name is required"),
  chefId: z.number(),
  ingredients: ingredientSchema
    .min(1, "At least one ingredient is required")
    .refine(
      (ings) => ings.reduce((sum, i) => sum + i.ingredientAmount, 0) === 100,
      "Ingredient amounts must total 100%",
    ),
});

const updateSchema = z.object({
  chefId: z.number(),
  ingredients: ingredientSchema
    .min(1, "At least one ingredient is required")
    .refine(
      (ings) => ings.reduce((sum, i) => sum + i.ingredientAmount, 0) === 100,
      "Ingredient amounts must total 100%",
    ),
});

export function DishForm({ dish, availableIngredients }: IDishFormProps) {
  const router = useRouter();
  const isEditing = !!dish;

  const defaultFormObject = isEditing
    ? {
        chefId: CHEF_ID,
        ingredients: dish.ingredients.map((i) => ({
          id: i.id,
          ingredientAmount: i.ingredientAmount,
        })),
      }
    : {
        name: "",
        chefId: CHEF_ID,
        ingredients: [] as { id: number; ingredientAmount: number }[],
      };

  const handleSubmit = async (payload: object) => {
    if (isEditing) {
      await api.dish.update(String(dish.id), payload);
    } else {
      await api.dish.store(payload);
    }
    router.refresh();
    router.push("/dishes");
  };

  return (
    <>
      {isEditing && (
        <div className="dish-meta">
          <span className="dish-meta__name">{dish.name}</span>
          <span className="dish-meta__version">v{dish.versionNumber}</span>
        </div>
      )}
      <Form
        defaultFormObject={defaultFormObject}
        submitAction={handleSubmit}
        validationRules={isEditing ? updateSchema : createSchema}
      >
        {!isEditing && (
          <Input
            name="name"
            label="Dish name"
            placeholder="e.g. Beef bourguignon"
          />
        )}
        <IngredientBuilder availableIngredients={availableIngredients} />
        <div className="form-actions">
          <Submit className="btn btn-primary">
            {isEditing ? "Save changes" : "Create dish"}
          </Submit>
          <Link href="/dishes" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </Form>
    </>
  );
}
