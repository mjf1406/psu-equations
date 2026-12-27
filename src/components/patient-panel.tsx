import { useRef, type KeyboardEvent } from "react";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { WorkPanel } from "@/components/work-panel";
import {
  bmiWork,
  formatNumber,
  hamwiWork,
  mifflinWork,
  type Patient,
  type Sex,
  type WorkedResult,
} from "@/lib/calculations";
import { focusNextField } from "@/lib/focus-next-field";
import type { IncrementSettings } from "@/lib/increments";

export type PatientForm = {
  age: string;
  sex: Sex | "";
  heightCm: string;
  weightKg: string;
};

type PatientPanelProps = {
  form: PatientForm;
  errors: Partial<Record<keyof PatientForm, string>>;
  patient: Patient | null;
  increments: IncrementSettings["patient"];
  onChange: (field: keyof PatientForm, value: string) => void;
};

export function PatientPanel({ form, errors, patient, increments, onChange }: PatientPanelProps) {
  const derived = patient
    ? {
        bmi: bmiWork(patient),
        ibw: hamwiWork(patient),
        msj: mifflinWork(patient),
      }
    : null;

  return (
    <section className="space-y-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
      <div>
        <h2 className="font-heading text-lg font-medium">Patient</h2>
        <p className="text-sm text-muted-foreground">
          Enter metric values once. Every tab reuses this panel.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field
          id="age"
          label="Age (years)"
          value={form.age}
          error={errors.age}
          min={15}
          max={120}
          increments={increments.age}
          onChange={(value) => onChange("age", value)}
        />
        <SexField
          value={form.sex}
          error={errors.sex}
          onChange={(value) => onChange("sex", value)}
        />
        <Field
          id="height"
          label="Height (cm)"
          value={form.heightCm}
          error={errors.heightCm}
          min={100}
          max={250}
          increments={increments.heightCm}
          onChange={(value) => onChange("heightCm", value)}
        />
        <Field
          id="weight"
          label="Weight (kg)"
          value={form.weightKg}
          error={errors.weightKg}
          min={20}
          max={400}
          increments={increments.weightKg}
          onChange={(value) => onChange("weightKg", value)}
        />
      </div>

      <div className="space-y-3">
        <div className="grid gap-4 sm:grid-cols-3">
          <DerivedResult
            label="BMI"
            value={derived ? `${formatNumber(derived.bmi.value, 1)} kg/m²` : "TBC"}
            workTitle="BMI work"
            result={derived?.bmi ?? null}
          />
          <DerivedResult
            label="Hamwi IBW"
            value={derived ? `${formatNumber(derived.ibw.value, 1)} kg` : "TBC"}
            workTitle="Hamwi IBW work"
            result={derived?.ibw ?? null}
          />
          <DerivedResult
            label="Mifflin-St Jeor"
            value={derived ? `${Math.round(derived.msj.value)} kcal/day` : "TBC"}
            detail={
              derived
                ? `Unrounded ${formatNumber(derived.msj.value, 2)} kcal/day`
                : "\u00a0"
            }
            workTitle="Mifflin-St Jeor work"
            result={derived?.msj ?? null}
          />
        </div>
        <p className="text-sm text-muted-foreground">
          TBC = to be calculated: BMI, Hamwi IBW, and Mifflin-St Jeor appear after age, sex, height, and weight are valid.
        </p>
      </div>
    </section>
  );
}

function DerivedResult({
  label,
  value,
  detail,
  workTitle,
  result,
}: {
  label: string;
  value: string;
  detail?: string;
  workTitle: string;
  result: WorkedResult | null;
}) {
  return (
    <div className="flex h-full flex-col gap-2 rounded-xl bg-muted/40 p-3 ring-1 ring-foreground/10">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="font-heading text-xl font-medium">{value}</p>
      <p className="text-xs text-muted-foreground">{detail ?? "\u00a0"}</p>
      {result ? (
        <details className="group mt-auto">
          <summary className="cursor-pointer text-sm text-primary select-none">Show work</summary>
          <div className="pt-3">
            <WorkPanel title={workTitle} steps={result.steps} />
          </div>
        </details>
      ) : (
        <p className="mt-auto text-sm text-muted-foreground">Show work</p>
      )}
    </div>
  );
}

function SexField({
  value,
  error,
  onChange,
}: {
  value: Sex | "";
  error?: string;
  onChange: (value: string) => void;
}) {
  const groupRef = useRef<HTMLDivElement>(null);

  function focusSexOption() {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const selected = group.querySelector<HTMLElement>(
      '[data-slot="radio-group-item"][data-checked], [data-slot="radio-group-item"][tabindex="0"]',
    );
    const first = group.querySelector<HTMLElement>('[data-slot="radio-group-item"]');
    (selected ?? first)?.focus();
  }

  function focusFollowingField() {
    const item = groupRef.current?.querySelector<HTMLElement>('[data-slot="radio-group-item"]');
    if (item) {
      focusNextField(item);
    }
  }

  function selectAndAdvance(next: Sex) {
    onChange(next);
    focusFollowingField();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      focusFollowingField();
      return;
    }

    const key = event.key.toLowerCase();
    if (key !== "m" && key !== "f") {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    selectAndAdvance(key === "m" ? "male" : "female");
  }

  return (
    <div className="space-y-2">
      <Label id="sex-label" onClick={focusSexOption}>
        Sex
      </Label>
      <RadioGroup
        ref={groupRef}
        id="sex"
        value={value}
        onValueChange={onChange}
        aria-labelledby="sex-label"
        aria-invalid={Boolean(error)}
        className="flex h-8 w-full flex-row items-center gap-4"
        onKeyDownCapture={handleKeyDown}
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem
            value="male"
            id="sex-male"
            aria-invalid={Boolean(error)}
            className="border-muted-foreground/70"
          />
          <Label htmlFor="sex-male">Male</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem
            value="female"
            id="sex-female"
            aria-invalid={Boolean(error)}
            className="border-muted-foreground/70"
          />
          <Label htmlFor="sex-female">Female</Label>
        </div>
      </RadioGroup>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function Field({
  id,
  label,
  value,
  error,
  min,
  max,
  increments,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  min: number;
  max: number;
  increments: IncrementSettings["patient"]["age"];
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <NumberInput
        id={id}
        value={value}
        min={min}
        max={max}
        increments={increments}
        aria-invalid={Boolean(error)}
        onChange={onChange}
      />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
