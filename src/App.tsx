import { useCalculator } from "@/lib/calculator-context";
import { PatientPanel } from "@/components/patient-panel";
import { WorkPanel } from "@/components/work-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  bmi,
  formatNumber,
  hamwiIbwKg,
  mifflinStJeor,
  parsePositiveNumber,
  pennStateWork,
  proteinNeeds,
  psu2003bApplies,
  psu2010Applies,
  type Patient,
} from "@/lib/calculations";
import type { IncrementModifiers, IncrementSettings } from "@/lib/increments";

export default function App() {
  const { form, ve, tmax, increments, patient, errors, updateForm, setVe, setTmax, clearInputs } =
    useCalculator();

  return (
    <>
      <ClearInputsButton onClear={clearInputs} />

      <PatientPanel
        form={form}
        errors={errors}
        patient={patient}
        increments={increments.patient}
        onChange={updateForm}
      />

      <Tabs defaultValue="psu-2003b" className="gap-4">
        <TabsList className="h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="psu-2003b">PSU 2003b</TabsTrigger>
          <TabsTrigger value="psu-2010">PSU 2010</TabsTrigger>
          <TabsTrigger value="protein">Protein Needs</TabsTrigger>
        </TabsList>

        <TabsContent value="psu-2003b">
          <PennStateTab
            equation="2003b"
            patient={patient}
            ve={ve}
            tmax={tmax}
            increments={increments.psu2003b}
            onVe={setVe}
            onTmax={setTmax}
          />
        </TabsContent>
        <TabsContent value="psu-2010">
          <PennStateTab
            equation="2010"
            patient={patient}
            ve={ve}
            tmax={tmax}
            increments={increments.psu2010}
            onVe={setVe}
            onTmax={setTmax}
          />
        </TabsContent>
        <TabsContent value="protein">
          <ProteinTab patient={patient} />
        </TabsContent>
      </Tabs>

      <ClearInputsButton onClear={clearInputs} />
    </>
  );
}

function ClearInputsButton({ onClear }: { onClear: () => void }) {
  return (
    <Button type="button" variant="destructive" size="lg" className="w-full" onClick={onClear}>
      Clear all inputs
    </Button>
  );
}

function PennStateTab({
  equation,
  patient,
  ve,
  tmax,
  increments,
  onVe,
  onTmax,
}: {
  equation: "2003b" | "2010";
  patient: Patient | null;
  ve: string;
  tmax: string;
  increments: IncrementSettings["psu2003b"];
  onVe: (value: string) => void;
  onTmax: (value: string) => void;
}) {
  const veValue = parsePositiveNumber(ve);
  const tmaxValue = parseTemperature(tmax);
  const veError = fieldError(ve, veValue, "Enter minute ventilation in L/min.");
  const tmaxError = temperatureError(tmax, tmaxValue);
  const msj = patient ? mifflinStJeor(patient) : null;
  const work =
    patient && veValue !== null && tmaxValue !== null
      ? pennStateWork(equation, patient, veValue, tmaxValue)
      : null;
  const applies =
    patient === null
      ? true
      : equation === "2003b"
        ? psu2003bApplies(patient, bmi(patient.weightKg, patient.heightCm))
        : psu2010Applies(patient, bmi(patient.weightKg, patient.heightCm));

  const intended =
    equation === "2003b"
      ? "Intended for BMI < 30 at any age, or BMI ≥ 30 and age ≤ 60 years."
      : "Intended for BMI ≥ 30 and age > 60 years.";

  return (
    <Card>
      <CardHeader>
        <CardTitle>{equation === "2003b" ? "Penn State 2003b" : "Penn State 2010"}</CardTitle>
        <CardDescription>{intended}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id={`${equation}-ve`}
            label="Minute ventilation, VE (L/min)"
            value={ve}
            error={veError}
            min={0.1}
            max={40}
            increments={increments.ve}
            onChange={onVe}
          />
          <NumberField
            id={`${equation}-tmax`}
            label="Max temperature, Tmax (°C)"
            value={tmax}
            error={tmaxError}
            min={30}
            max={45}
            increments={increments.tmax}
            onChange={onTmax}
          />
        </div>

        {msj !== null ? (
          <p className="text-sm">
            Using MSJ ={" "}
            <span className="font-medium">
              {Math.round(msj)} kcal/day
            </span>
            <span className="text-muted-foreground">
              {" "}
              (unrounded {formatNumber(msj, 2)} kcal/day)
            </span>
          </p>
        ) : null}

        {!patient ? (
          <MissingPatient />
        ) : !applies ? (
          <Badge variant="destructive">
            This patient is outside the intended group for this equation. The result is still shown
            so it can be compared.
          </Badge>
        ) : (
          <Badge variant="secondary">Patient matches the intended group.</Badge>
        )}

        {work ? (
          <ResultBlock
            label="Estimated RMR"
            value={`${Math.round(work.value)} kcal/day`}
            detail={`Unrounded ${formatNumber(work.value, 2)} kcal/day`}
            workTitle={equation === "2003b" ? "Penn State 2003b work" : "Penn State 2010 work"}
            steps={work.steps}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            Complete the patient panel and both ventilator inputs to calculate the estimate. Open
            Show work to check the substituted equation.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function ProteinTab({ patient }: { patient: Patient | null }) {
  const result = patient
    ? proteinNeeds(
        patient,
        bmi(patient.weightKg, patient.heightCm),
        hamwiIbwKg(patient.sex, patient.heightCm),
      )
    : null;
  const same = result ? Math.abs(result.minGrams - result.maxGrams) < 0.05 : false;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Protein Needs</CardTitle>
        <CardDescription>
          Higher protein amounts may be required for burns, trauma, and surgery.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!patient || !result ? (
          <MissingPatient />
        ) : (
          <ResultBlock
            label="Estimated protein"
            value={
              same
                ? `${formatNumber(result.minGrams, 1)} g/day`
                : `${formatNumber(result.minGrams, 1)}–${formatNumber(result.maxGrams, 1)} g/day`
            }
            detail={result.band}
            workTitle="Protein Needs work"
            steps={result.steps}
          />
        )}
      </CardContent>
    </Card>
  );
}

function ResultBlock({
  label,
  value,
  detail,
  workTitle,
  steps,
}: {
  label: string;
  value: string;
  detail: string;
  workTitle: string;
  steps: { label: string; latex: string }[];
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-primary/10 px-4 py-3">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">{label}</p>
        <p className="font-heading text-2xl font-medium">{value}</p>
        <p className="text-sm text-muted-foreground">{detail}</p>
      </div>
      <details className="group">
        <summary className="cursor-pointer text-sm text-primary select-none">Show work</summary>
        <div className="pt-3">
          <WorkPanel title={workTitle} steps={steps} />
        </div>
      </details>
    </div>
  );
}

function MissingPatient() {
  return (
    <p className="text-sm text-muted-foreground">
      Enter a valid age, sex, height, and weight to calculate.
    </p>
  );
}

function NumberField({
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
  increments: IncrementModifiers;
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

function fieldError(raw: string, value: number | null, message: string): string | undefined {
  if (raw.trim() === "") {
    return undefined;
  }

  if (value === null || value > 40) {
    return message;
  }

  return undefined;
}

function parseTemperature(raw: string): number | null {
  if (raw.trim() === "") {
    return null;
  }

  const value = Number(raw);
  if (!Number.isFinite(value) || value < 30 || value > 45) {
    return null;
  }

  return value;
}

function temperatureError(raw: string, value: number | null): string | undefined {
  if (raw.trim() === "") {
    return undefined;
  }

  if (value === null) {
    return "Enter Tmax between 30 and 45 °C.";
  }

  return undefined;
}
