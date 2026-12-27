import { createContext, useContext } from "react";
import type { PatientForm } from "@/components/patient-panel";
import type { Patient } from "@/lib/calculations";
import type { IncrementSettings } from "@/lib/increments";

export type CalculatorContextValue = {
  form: PatientForm;
  ve: string;
  tmax: string;
  increments: IncrementSettings;
  patient: Patient | null;
  errors: Partial<Record<keyof PatientForm, string>>;
  updateForm: (field: keyof PatientForm, value: string) => void;
  setVe: (value: string) => void;
  setTmax: (value: string) => void;
  setIncrements: (increments: IncrementSettings) => void;
  clearInputs: () => void;
};

export const CalculatorContext = createContext<CalculatorContextValue | null>(null);

export function useCalculator() {
  const context = useContext(CalculatorContext);
  if (!context) {
    throw new Error("useCalculator must be used within CalculatorProvider.");
  }
  return context;
}
