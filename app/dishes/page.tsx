import Link from "next/link";
import { dishRepository } from "@/lib/repositories/dishRepository";

const CHEF_ID = 1;

export default async function DishesPage() {
  let dishes: Awaited<ReturnType<typeof dishRepository.findAllByChefId>> = [];

  try {
    dishes = await dishRepository.findAllByChefId(CHEF_ID);
  } catch (err) {
    console.error(err);
    // DB unavailable — show empty state
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Dishes</h1>
        <Link href="/dishes/new" className="btn btn-primary">
          + New Dish
        </Link>
      </div>

      {dishes.length === 0 ? (
        <div className="empty-state">
          <p>No dishes yet.</p>
          <Link href="/dishes/new">Create your first dish →</Link>
        </div>
      ) : (
        <div className="dish-grid">
          {dishes.map((dish) => (
            <Link
              key={dish.id}
              href={`/dishes/${dish.id}`}
              className="dish-card"
            >
              <div className="dish-card__header">
                <h2>{dish.name}</h2>
                <span className="dish-card__version">
                  v{dish.versionNumber}
                </span>
              </div>
              <p className="dish-card__ingredients">
                {dish.ingredients.length} ingredient
                {dish.ingredients.length !== 1 ? "s" : ""}
              </p>
              {dish.ingredients.length > 0 && (
                <div className="dish-card__ingredient-list">
                  {dish.ingredients.slice(0, 3).map((i) => (
                    <span key={i.id} className="ingredient-tag">
                      {i.name} {i.ingredientAmount}%
                    </span>
                  ))}
                  {dish.ingredients.length > 3 && (
                    <span className="ingredient-tag">
                      +{dish.ingredients.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
