import { parsePositiveNumber, type Patient, type Sex } from "@/lib/calculations";
import type { PatientForm } from "@/components/patient-panel";

export function parsePatient(form: PatientForm): {
  patient: Patient | null;
  errors: Partial<Record<keyof PatientForm, string>>;
} {
  const errors: Partial<Record<keyof PatientForm, string>> = {};
  const age = parseBounded(form.age, 15, 120, "Age must be 15-120 years.");
  const heightCm = parseBounded(form.heightCm, 100, 250, "Height must be 100-250 cm.");
  const weightKg = parseBounded(form.weightKg, 20, 400, "Weight must be 20-400 kg.");

  if (age.error) errors.age = age.error;
  if (heightCm.error) errors.heightCm = heightCm.error;
  if (weightKg.error) errors.weightKg = weightKg.error;
  if (form.sex !== "male" && form.sex !== "female" && form.sex !== "") {
    errors.sex = "Select male or female.";
  }

  if (
    age.value === null ||
    heightCm.value === null ||
    weightKg.value === null ||
    (form.sex !== "male" && form.sex !== "female")
  ) {
    if (form.sex === "") {
      errors.sex = formTouched(form) ? "Select male or female." : undefined;
    }
    return { patient: null, errors };
  }

  return {
    patient: {
      age: age.value,
      sex: form.sex as Sex,
      heightCm: heightCm.value,
      weightKg: weightKg.value,
    },
    errors,
  };
}

function formTouched(form: PatientForm): boolean {
  return Object.values(form).some((value) => value.trim() !== "");
}

function parseBounded(
  raw: string,
  min: number,
  max: number,
  rangeMessage: string,
): { value: number | null; error?: string } {
  if (raw.trim() === "") {
    return { value: null };
  }

  const value = parsePositiveNumber(raw);
  if (value === null || value < min || value > max) {
    return { value: null, error: rangeMessage };
  }

  return { value };
}
