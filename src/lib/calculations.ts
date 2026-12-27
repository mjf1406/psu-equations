export type Sex = "male" | "female";

export type Patient = {
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
};

export type WorkStep = {
  label: string;
  latex: string;
};

export type WorkedResult = {
  value: number;
  unit: string;
  steps: WorkStep[];
};

export type ProteinResult = {
  minGrams: number;
  maxGrams: number;
  band: string;
  weightUsedKg: number;
  weightLabel: "ABW" | "IBW";
  steps: WorkStep[];
};

const CM_PER_INCH = 2.54;
const INCHES_AT_FIVE_FEET = 60;

export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) {
    return "—";
  }

  const rounded = Number(value.toFixed(digits));
  return String(rounded);
}

export function parsePositiveNumber(raw: string): number | null {
  if (raw.trim() === "") {
    return null;
  }

  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }

  return value;
}

export function heightInches(heightCm: number): number {
  return heightCm / CM_PER_INCH;
}

export function bmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function hamwiIbwKg(sex: Sex, heightCm: number): number {
  const inches = heightInches(heightCm);
  const inchesFromFiveFeet = inches - INCHES_AT_FIVE_FEET;
  const baseKg = sex === "male" ? 48.0 : 45.5;
  const kgPerInch = sex === "male" ? 2.7 : 2.2;
  return baseKg + kgPerInch * inchesFromFiveFeet;
}

export function mifflinStJeor(patient: Patient): number {
  const base = 9.99 * patient.weightKg + 6.25 * patient.heightCm - 4.92 * patient.age;

  return patient.sex === "male" ? base + 5 : base - 161;
}

export function pennState2003b(msj: number, minuteVentilation: number, tmaxC: number): number {
  return msj * 0.96 + minuteVentilation * 31 + tmaxC * 167 - 6212;
}

export function pennState2010(msj: number, minuteVentilation: number, tmaxC: number): number {
  return msj * 0.71 + minuteVentilation * 64 + tmaxC * 85 - 3085;
}

export function isObese(bmiValue: number): boolean {
  return bmiValue >= 30;
}

export function psu2003bApplies(patient: Patient, bmiValue: number): boolean {
  return !isObese(bmiValue) || patient.age <= 60;
}

export function psu2010Applies(patient: Patient, bmiValue: number): boolean {
  return isObese(bmiValue) && patient.age > 60;
}

export function proteinNeeds(patient: Patient, bmiValue: number, ibwKg: number): ProteinResult {
  if (bmiValue < 30) {
    return {
      minGrams: 1.2 * patient.weightKg,
      maxGrams: 2.0 * patient.weightKg,
      band: "BMI < 30: 1.2-2.0 g/kg actual body weight",
      weightUsedKg: patient.weightKg,
      weightLabel: "ABW",
      steps: proteinSteps({
        bmiValue,
        band: "BMI < 30",
        factorMin: 1.2,
        factorMax: 2.0,
        weightKg: patient.weightKg,
        weightLabel: "ABW",
      }),
    };
  }

  if (bmiValue < 40) {
    return {
      minGrams: 2.0 * ibwKg,
      maxGrams: 2.0 * ibwKg,
      band: "BMI 30-40: 2.0 g/kg Hamwi IBW",
      weightUsedKg: ibwKg,
      weightLabel: "IBW",
      steps: proteinSteps({
        bmiValue,
        band: "BMI 30-40",
        factorMin: 2.0,
        factorMax: 2.0,
        weightKg: ibwKg,
        weightLabel: "IBW",
      }),
    };
  }

  return {
    minGrams: 2.0 * ibwKg,
    maxGrams: 2.5 * ibwKg,
    band: "BMI ≥ 40: 2.0-2.5 g/kg Hamwi IBW",
    weightUsedKg: ibwKg,
    weightLabel: "IBW",
    steps: proteinSteps({
      bmiValue,
      band: "BMI ≥ 40",
      factorMin: 2.0,
      factorMax: 2.5,
      weightKg: ibwKg,
      weightLabel: "IBW",
    }),
  };
}

export function bmiWork(patient: Patient): WorkedResult {
  const heightM = patient.heightCm / 100;
  const value = bmi(patient.weightKg, patient.heightCm);

  return {
    value,
    unit: "kg/m²",
    steps: [
      {
        label: "Formula",
        latex: String.raw`\mathrm{BMI} = \dfrac{W}{H_{\mathrm{m}}^{2}}`,
      },
      {
        label: "Height in meters",
        latex: String.raw`H_{\mathrm{m}} = \dfrac{${formatNumber(patient.heightCm, 1)}}{100} = ${formatNumber(heightM, 3)}\ \mathrm{m}`,
      },
      {
        label: "Substitution",
        latex: String.raw`\mathrm{BMI} = \dfrac{${formatNumber(patient.weightKg, 1)}}{${formatNumber(heightM, 3)}^{2}} = ${formatNumber(value, 2)}\ \mathrm{kg/m^{2}}`,
      },
    ],
  };
}

export function hamwiWork(patient: Patient): WorkedResult {
  const inches = heightInches(patient.heightCm);
  const inchesFromFiveFeet = inches - INCHES_AT_FIVE_FEET;
  const value = hamwiIbwKg(patient.sex, patient.heightCm);
  const baseKg = patient.sex === "male" ? 48.0 : 45.5;
  const kgPerInch = patient.sex === "male" ? 2.7 : 2.2;
  const sexLabel = patient.sex === "male" ? "men" : "women";

  return {
    value,
    unit: "kg",
    steps: [
      {
        label: "Height conversion",
        latex: String.raw`H_{\mathrm{in}} = \dfrac{${formatNumber(patient.heightCm, 1)}}{2.54} = ${formatNumber(inches, 2)}\ \mathrm{in}`,
      },
      {
        label: "Inches from 5 ft",
        latex: String.raw`H_{\mathrm{in}} - 60 = ${formatNumber(inches, 2)} - 60 = ${formatNumber(inchesFromFiveFeet, 2)}`,
      },
      {
        label: `Hamwi IBW (${sexLabel})`,
        latex: String.raw`\mathrm{IBW} = ${formatNumber(baseKg, 1)} + ${formatNumber(kgPerInch, 1)} \times (${formatNumber(inchesFromFiveFeet, 2)}) = ${formatNumber(value, 2)}\ \mathrm{kg}`,
      },
    ],
  };
}

export function mifflinWork(patient: Patient): WorkedResult {
  const weightTerm = 9.99 * patient.weightKg;
  const heightTerm = 6.25 * patient.heightCm;
  const ageTerm = 4.92 * patient.age;
  const value = mifflinStJeor(patient);
  const sexSign = patient.sex === "male" ? "+" : "-";
  const sexAbs = patient.sex === "male" ? 5 : 161;

  return {
    value,
    unit: "kcal/day",
    steps: [
      {
        label: "Formula",
        latex:
          patient.sex === "male"
            ? String.raw`\mathrm{MSJ} = 9.99(W) + 6.25(H) - 4.92(A) + 5`
            : String.raw`\mathrm{MSJ} = 9.99(W) + 6.25(H) - 4.92(A) - 161`,
      },
      {
        label: "Substitution",
        latex: String.raw`\mathrm{MSJ} = 9.99(${formatNumber(patient.weightKg, 1)}) + 6.25(${formatNumber(patient.heightCm, 1)}) - 4.92(${formatNumber(patient.age, 0)}) ${sexSign} ${sexAbs}`,
      },
      {
        label: "Term values",
        latex: String.raw`\mathrm{MSJ} = ${formatNumber(weightTerm, 2)} + ${formatNumber(heightTerm, 2)} - ${formatNumber(ageTerm, 2)} ${sexSign} ${sexAbs}`,
      },
      {
        label: "Result",
        latex: String.raw`\mathrm{MSJ} = ${formatNumber(value, 2)}\ \mathrm{kcal/day} \approx ${Math.round(value)}\ \mathrm{kcal/day}`,
      },
    ],
  };
}

export function pennStateWork(
  equation: "2003b" | "2010",
  patient: Patient,
  minuteVentilation: number,
  tmaxC: number,
): WorkedResult {
  const msj = mifflinStJeor(patient);
  const msjCoeff = equation === "2003b" ? 0.96 : 0.71;
  const veCoeff = equation === "2003b" ? 31 : 64;
  const tmaxCoeff = equation === "2003b" ? 167 : 85;
  const constant = equation === "2003b" ? 6212 : 3085;
  const msjTerm = msj * msjCoeff;
  const veTerm = minuteVentilation * veCoeff;
  const tmaxTerm = tmaxC * tmaxCoeff;
  const value =
    equation === "2003b"
      ? pennState2003b(msj, minuteVentilation, tmaxC)
      : pennState2010(msj, minuteVentilation, tmaxC);
  const name = equation === "2003b" ? "PSU\\ 2003b" : "PSU\\ 2010";

  return {
    value,
    unit: "kcal/day",
    steps: [
      ...mifflinWork(patient).steps,
      {
        label: "Penn State formula",
        latex: String.raw`\mathrm{${name}} = \mathrm{MSJ}(${formatNumber(msjCoeff, 2)}) + V_{E}(${veCoeff}) + T_{\max}(${tmaxCoeff}) - ${constant}`,
      },
      {
        label: "Substitution",
        latex: String.raw`\mathrm{${name}} = ${formatNumber(msj, 2)}(${formatNumber(msjCoeff, 2)}) + ${formatNumber(minuteVentilation, 2)}(${veCoeff}) + ${formatNumber(tmaxC, 1)}(${tmaxCoeff}) - ${constant}`,
      },
      {
        label: "Term values",
        latex: String.raw`\mathrm{${name}} = ${formatNumber(msjTerm, 2)} + ${formatNumber(veTerm, 2)} + ${formatNumber(tmaxTerm, 2)} - ${constant}`,
      },
      {
        label: "Result",
        latex: String.raw`\mathrm{${name}} = ${formatNumber(value, 2)}\ \mathrm{kcal/day} \approx ${Math.round(value)}\ \mathrm{kcal/day}`,
      },
    ],
  };
}

function proteinSteps({
  bmiValue,
  band,
  factorMin,
  factorMax,
  weightKg,
  weightLabel,
}: {
  bmiValue: number;
  band: string;
  factorMin: number;
  factorMax: number;
  weightKg: number;
  weightLabel: "ABW" | "IBW";
}): WorkStep[] {
  const minGrams = factorMin * weightKg;
  const maxGrams = factorMax * weightKg;
  const sameFactor = factorMin === factorMax;

  return [
    {
      label: "BMI used for band",
      latex: String.raw`\mathrm{BMI} = ${formatNumber(bmiValue, 2)}\ \mathrm{kg/m^{2}} \rightarrow \text{${band}}`,
    },
    {
      label: "Weight used",
      latex: String.raw`${weightLabel} = ${formatNumber(weightKg, 2)}\ \mathrm{kg}`,
    },
    {
      label: "Formula",
      latex: sameFactor
        ? String.raw`\mathrm{Protein} = ${formatNumber(factorMin, 1)}\ \mathrm{g/kg} \times ${weightLabel}`
        : String.raw`\mathrm{Protein} = ${formatNumber(factorMin, 1)}\text{–}${formatNumber(factorMax, 1)}\ \mathrm{g/kg} \times ${weightLabel}`,
    },
    {
      label: "Substitution",
      latex: sameFactor
        ? String.raw`\mathrm{Protein} = ${formatNumber(factorMin, 1)} \times ${formatNumber(weightKg, 2)} = ${formatNumber(minGrams, 1)}\ \mathrm{g/day}`
        : String.raw`\mathrm{Protein}_{\min} = ${formatNumber(factorMin, 1)} \times ${formatNumber(weightKg, 2)} = ${formatNumber(minGrams, 1)}\ \mathrm{g/day}`,
    },
    ...(sameFactor
      ? []
      : [
          {
            label: "Upper end of range",
            latex: String.raw`\mathrm{Protein}_{\max} = ${formatNumber(factorMax, 1)} \times ${formatNumber(weightKg, 2)} = ${formatNumber(maxGrams, 1)}\ \mathrm{g/day}`,
          },
        ]),
  ];
}
