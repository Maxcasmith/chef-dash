import type { IIngredientEntity } from "./ingredient";

export interface IDishEntity {
  id: number;
  chefId: number;
  name: string;
  versionNumber: number;
  ingredients: IIngredientEntity[];
}

export class DishEntity implements IDishEntity {
  readonly id: number;
  readonly chefId: number;
  readonly name: string;
  readonly versionNumber: number;
  readonly ingredients: IIngredientEntity[];

  constructor(props: {
    id: number;
    chefId: number;
    name: string;
    versionNumber: number;
    ingredients: IIngredientEntity[];
  }) {
    this.id = props.id;
    this.chefId = props.chefId;
    this.name = props.name;
    this.versionNumber = props.versionNumber;
    this.ingredients = props.ingredients;
  }

  belongsToChef(chefId: number): boolean {
    return this.chefId === chefId;
  }

  totalIngredientPercentage(): number {
    return this.ingredients.reduce((sum, i) => sum + i.ingredientAmount, 0);
  }

  isValid(): boolean {
    return this.totalIngredientPercentage() === 100;
  }
}
