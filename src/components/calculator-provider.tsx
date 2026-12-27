import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { PatientForm } from "@/components/patient-panel";
import {
  CalculatorContext,
  type CalculatorContextValue,
} from "@/lib/calculator-context";
import { loadIncrements, saveIncrements, type IncrementSettings } from "@/lib/increments";
import { parsePatient } from "@/lib/parse-patient";

const emptyForm: PatientForm = {
  age: "",
  sex: "",
  heightCm: "",
  weightKg: "",
};

export function CalculatorProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<PatientForm>(emptyForm);
  const [ve, setVe] = useState("");
  const [tmax, setTmax] = useState("");
  const [increments, setIncrements] = useState<IncrementSettings>(loadIncrements);
  const patientState = useMemo(() => parsePatient(form), [form]);

  useEffect(() => {
    saveIncrements(increments);
  }, [increments]);

  function updateForm(field: keyof PatientForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function clearInputs() {
    setForm(emptyForm);
    setVe("");
    setTmax("");
  }

  const value: CalculatorContextValue = {
    form,
    ve,
    tmax,
    increments,
    patient: patientState.patient,
    errors: patientState.errors,
    updateForm,
    setVe,
    setTmax,
    setIncrements,
    clearInputs,
  };

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}
