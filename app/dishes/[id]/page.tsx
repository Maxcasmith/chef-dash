import { notFound } from "next/navigation";
import { dishRepository } from "@/lib/repositories/dishRepository";
import { ingredientRepository } from "@/lib/repositories/ingredientsRepository";
import { DishForm } from "../components/DishForm";

const CHEF_ID = 1;

export default async function EditDishPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [dish, availableIngredients] = await Promise.all([
    dishRepository.findByIdAndChefId(Number(id), CHEF_ID),
    ingredientRepository.findAll(),
  ]);

  if (!dish) notFound();

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Edit Dish</h1>
      </div>
      <div className="form-container">
        <DishForm dish={dish} availableIngredients={availableIngredients} />
      </div>
    </div>
  );
}
