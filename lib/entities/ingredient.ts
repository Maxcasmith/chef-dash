export interface IIngredientEntity {
  id: number;
  name: string;
  ingredientAmount: number;
}

export class IngredientEntity implements IIngredientEntity {
  readonly id: number;
  readonly name: string;
  readonly ingredientAmount: number;

  constructor(props: { id: number; name: string; ingredientAmount: number }) {
    this.id = props.id;
    this.name = props.name;
    this.ingredientAmount = props.ingredientAmount;
  }

  isValidAmount(): boolean {
    return this.ingredientAmount > 0 && this.ingredientAmount <= 100;
  }
}
