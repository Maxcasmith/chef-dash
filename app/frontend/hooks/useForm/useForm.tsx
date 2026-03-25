import { useEffect, useReducer, useState } from "react";
import type z from "zod";

interface UseFormProps<G> {
  initialValue: G;
  submitAction: (form: G) => Promise<void>;
  validationRules?: z.ZodType;
}

export function useForm<G extends object>({
  initialValue,
  submitAction,
  validationRules,
}: UseFormProps<G>) {
  const [formActive, setFormActive] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errors, setErrors] = useState<Map<string, string[]>>(new Map());
  const [form, setForm] = useReducer(
    (currentState: G, incoming: Partial<G>) => {
      return { ...currentState, ...incoming };
    },
    initialValue,
  );

  const activateForm = () => setFormActive(true);
  const submit = () => setIsSubmitting(true);

  useEffect(() => {
    if (!isSubmitting) return;

    new Promise(async (resolve, reject) => {
      setErrors(new Map());
      setFormActive(false);
      try {
        if (validationRules) {
          validationRules.parse(form);
        }

        await submitAction(form);

        resolve(true);
      } catch (err) {
        reject(err);
      }
    })
      .then(() => {
        console.log("Complete request");
      })
      .catch((err) => {
        if (err.issues) {
          console.error(err.issues);
          const errMap = err.issues.reduce(
            (current: Map<string, string[]>, next: any) => {
              current.set(next.path[0], [next.message]);
              return current;
            },
            new Map(),
          );

          setErrors(errMap);
        }
      })
      .finally(() => {
        setIsSubmitting(false);
        activateForm();
      });

    return;
  }, [isSubmitting]);

  return {
    form,
    setForm,
    formActive,
    activateForm,
    submit,
    isSubmitting,
    errors,
  };
}
