"use client";

import { useEffect, useState } from "react";
import { useFormContext } from "@/app/frontend/components/Form/Form";
import type { IIngredientEntity } from "@/lib/entities/ingredient";

interface IngredientRow {
  id: number;
  ingredientAmount: number;
}

interface IngredientBuilderProps {
  availableIngredients: IIngredientEntity[];
}

export function IngredientBuilder({ availableIngredients }: IngredientBuilderProps) {
  const formContext = useFormContext();

  const [rows, setRows] = useState<IngredientRow[]>(
    () => formContext?.form?.ingredients ?? [],
  );

  const disabled = formContext ? !formContext.formActive : false;
  const ingredientErrors = formContext?.errors.get("ingredients");
  const total = rows.reduce((sum, r) => sum + r.ingredientAmount, 0);

  useEffect(() => {
    formContext?.setForm({ ingredients: rows });
  }, [rows]);

  const usedIds = new Set(rows.map((r) => r.id));
  const unusedIngredients = availableIngredients.filter((i) => !usedIds.has(i.id));

  const addRow = () => {
    if (unusedIngredients.length === 0) return;
    setRows((prev) => [
      ...prev,
      { id: unusedIngredients[0].id, ingredientAmount: 0 },
    ]);
  };

  const removeRow = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const updateId = (index: number, id: number) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, id } : row)),
    );
  };

  const updateAmount = (index: number, ingredientAmount: number) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ingredientAmount } : row)),
    );
  };

  return (
    <div className="ingredient-builder">
      <div className="ingredient-builder__header">
        <h3>Ingredients</h3>
        <span className={total === 100 ? "amount-valid" : "amount-invalid"}>
          {total}% / 100%
        </span>
      </div>

      {rows.length === 0 && (
        <p className="ingredient-builder__empty">
          No ingredients added yet. Use the button below to get started.
        </p>
      )}

      {rows.map((row, index) => {
        const optionsForRow = availableIngredients.filter(
          (i) => i.id === row.id || !usedIds.has(i.id),
        );
        return (
          <div key={index} className="ingredient-row">
            <select
              className="ingredient-select"
              value={row.id}
              disabled={disabled}
              onChange={(e) => updateId(index, Number(e.target.value))}
            >
              {optionsForRow.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
            <div className="ingredient-amount">
              <input
                type="number"
                className="amount-input"
                value={row.ingredientAmount}
                min={1}
                max={100}
                disabled={disabled}
                onChange={(e) => updateAmount(index, Number(e.target.value))}
              />
              <span>%</span>
            </div>
            <button
              type="button"
              className="btn-remove"
              disabled={disabled}
              onClick={() => removeRow(index)}
            >
              Remove
            </button>
          </div>
        );
      })}

      <button
        type="button"
        className="btn-add-ingredient"
        disabled={disabled || unusedIngredients.length === 0}
        onClick={addRow}
      >
        + Add ingredient
      </button>

      {ingredientErrors && (
        <div className="input--errors--container" style={{ marginTop: "12px" }}>
          <span>Please address the following errors</span>
          <ul>
            {ingredientErrors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
