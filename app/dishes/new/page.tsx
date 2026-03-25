import { ingredientRepository } from "@/lib/repositories/ingredientsRepository";
import { DishForm } from "../components/DishForm";

export default async function NewDishPage() {
  let availableIngredients: Awaited<
    ReturnType<typeof ingredientRepository.findAll>
  > = [];

  try {
    availableIngredients = await ingredientRepository.findAll();
  } catch {
    // DB unavailable
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>New Dish</h1>
      </div>
      <div className="form-container">
        <DishForm availableIngredients={availableIngredients} />
      </div>
    </div>
  );
}
