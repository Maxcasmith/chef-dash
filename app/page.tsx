import Link from "next/link";

export default function Home() {
  return (
    <section className="hero">
      <div className="hero__badge">Chef Dashboard</div>
      <h1 className="hero__title">
        Your kitchen.<br />
        Your recipes.<br />
        Simplified.
      </h1>
      <p className="hero__subtitle">
        ChefDash helps you manage your dishes and ingredient lists in one
        clean, focused workspace.
      </p>
      <Link href="/dishes" className="btn btn-primary btn-lg">
        View My Dishes
      </Link>

      <div className="hero__features">
        <div className="feature-card">
          <span className="feature-card__icon">🍽️</span>
          <h3>Dish Library</h3>
          <p>Keep all your recipes organised and easy to find.</p>
        </div>
        <div className="feature-card">
          <span className="feature-card__icon">🥗</span>
          <h3>Ingredient Tracking</h3>
          <p>Manage ingredient percentages for precise, repeatable recipes.</p>
        </div>
        <div className="feature-card">
          <span className="feature-card__icon">📋</span>
          <h3>Version History</h3>
          <p>Every update is versioned so you never lose a recipe.</p>
        </div>
      </div>
    </section>
  );
}
