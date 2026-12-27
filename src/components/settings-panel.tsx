import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import {
  defaultIncrements,
  type IncrementModifiers,
  type IncrementSettings,
} from "@/lib/increments";

const editorIncrements: IncrementModifiers = {
  click: 0.1,
  ctrlClick: 0.5,
  shiftClick: 1,
  ctrlShiftClick: 5,
};

const modifierFields: { key: keyof IncrementModifiers; label: string }[] = [
  { key: "click", label: "Click" },
  { key: "ctrlClick", label: "Ctrl + Click" },
  { key: "shiftClick", label: "Shift + Click" },
  { key: "ctrlShiftClick", label: "Ctrl + Shift + Click" },
];

type SettingsPanelProps = {
  increments: IncrementSettings;
  onChange: (increments: IncrementSettings) => void;
};

export function SettingsPanel({ increments, onChange }: SettingsPanelProps) {
  return (
    <Card>
      <CardHeader className="gap-3 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="space-y-1">
          <CardTitle>Increment settings</CardTitle>
          <CardDescription>
            Set how much each plus or minus click changes a parameter. Patient increments apply on
            every equation tab. PSU 2003b and PSU 2010 keep separate VE and Tmax increments.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange(structuredClone(defaultIncrements))}
        >
          Reset defaults
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <IncrementGroup
          title="Patient"
          description="Shared age, height, and weight fields."
          rows={[
            {
              id: "patient-age",
              label: "Age (years)",
              value: increments.patient.age,
              onChange: (age) =>
                onChange({ ...increments, patient: { ...increments.patient, age } }),
            },
            {
              id: "patient-height",
              label: "Height (cm)",
              value: increments.patient.heightCm,
              onChange: (heightCm) =>
                onChange({ ...increments, patient: { ...increments.patient, heightCm } }),
            },
            {
              id: "patient-weight",
              label: "Weight (kg)",
              value: increments.patient.weightKg,
              onChange: (weightKg) =>
                onChange({ ...increments, patient: { ...increments.patient, weightKg } }),
            },
          ]}
        />
        <IncrementGroup
          title="PSU 2003b"
          rows={[
            {
              id: "psu-2003b-ve",
              label: "Minute ventilation, VE (L/min)",
              value: increments.psu2003b.ve,
              onChange: (ve) =>
                onChange({ ...increments, psu2003b: { ...increments.psu2003b, ve } }),
            },
            {
              id: "psu-2003b-tmax",
              label: "Max temperature, Tmax (°C)",
              value: increments.psu2003b.tmax,
              onChange: (tmax) =>
                onChange({ ...increments, psu2003b: { ...increments.psu2003b, tmax } }),
            },
          ]}
        />
        <IncrementGroup
          title="PSU 2010"
          rows={[
            {
              id: "psu-2010-ve",
              label: "Minute ventilation, VE (L/min)",
              value: increments.psu2010.ve,
              onChange: (ve) =>
                onChange({ ...increments, psu2010: { ...increments.psu2010, ve } }),
            },
            {
              id: "psu-2010-tmax",
              label: "Max temperature, Tmax (°C)",
              value: increments.psu2010.tmax,
              onChange: (tmax) =>
                onChange({ ...increments, psu2010: { ...increments.psu2010, tmax } }),
            },
          ]}
        />
      </CardContent>
    </Card>
  );
}

function IncrementGroup({
  title,
  description,
  rows,
}: {
  title: string;
  description?: string;
  rows: {
    id: string;
    label: string;
    value: IncrementModifiers;
    onChange: (value: IncrementModifiers) => void;
  }[];
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="font-heading text-sm font-medium">{title}</h3>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.id} className="space-y-2 rounded-xl bg-muted/40 p-3 ring-1 ring-foreground/10">
            <p className="text-sm font-medium">{row.label}</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {modifierFields.map((field) => {
                const inputId = `${row.id}-${field.key}`;
                return (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={inputId}>{field.label}</Label>
                    <IncrementValueInput
                      id={inputId}
                      value={row.value[field.key]}
                      onChange={(next) => row.onChange({ ...row.value, [field.key]: next })}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function IncrementValueInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <NumberInput
      id={id}
      min={0.01}
      increments={editorIncrements}
      value={draft ?? String(value)}
      onChange={(raw) => {
        setDraft(raw);
        const next = Number(raw);
        if (Number.isFinite(next) && next > 0) {
          onChange(next);
        }
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
