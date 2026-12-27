import { describe, expect, test } from "vite-plus/test";
import {
  bmi,
  hamwiIbwKg,
  mifflinStJeor,
  pennState2003b,
  pennState2010,
  proteinNeeds,
  type Patient,
} from "./calculations";

const male: Patient = {
  age: 45,
  sex: "male",
  heightCm: 175,
  weightKg: 80,
};

const femaleObeseOlder: Patient = {
  age: 68,
  sex: "female",
  heightCm: 160,
  weightKg: 90,
};

describe("dietitian equations", () => {
  test("Mifflin-St Jeor uses the reference-card coefficients", () => {
    expect(mifflinStJeor(male)).toBeCloseTo(1676.55, 5);
    expect(mifflinStJeor({ ...male, sex: "female" })).toBeCloseTo(1510.55, 5);
  });

  test("Penn State 2003b substitutes MSJ, VE, and Tmax", () => {
    const msj = mifflinStJeor(male);
    expect(pennState2003b(msj, 8, 37.5)).toBeCloseTo(1907.988, 3);
  });

  test("Penn State 2010 substitutes MSJ, VE, and Tmax", () => {
    const msj = mifflinStJeor(femaleObeseOlder);
    expect(pennState2010(msj, 7.5, 38)).toBeCloseTo(msj * 0.71 + 7.5 * 64 + 38 * 85 - 3085, 8);
  });

  test("BMI and Hamwi IBW match metric conversions", () => {
    expect(bmi(80, 175)).toBeCloseTo(26.1224, 3);
    expect(hamwiIbwKg("male", 175)).toBeCloseTo(72.0236, 3);
    expect(hamwiIbwKg("female", 160)).toBeCloseTo(52.0827, 3);
  });

  test("protein bands switch at BMI 30 and 40", () => {
    const ibw = hamwiIbwKg("male", 175);
    const under = proteinNeeds(male, 26.1, ibw);
    expect(under.minGrams).toBeCloseTo(96, 5);
    expect(under.maxGrams).toBeCloseTo(160, 5);

    const obese: Patient = { ...male, weightKg: 100 };
    const obeseIbw = hamwiIbwKg("male", 175);
    const mid = proteinNeeds(obese, 32.7, obeseIbw);
    expect(mid.minGrams).toBeCloseTo(2 * obeseIbw, 5);
    expect(mid.maxGrams).toBeCloseTo(2 * obeseIbw, 5);

    const high = proteinNeeds({ ...male, weightKg: 130 }, 42.4, obeseIbw);
    expect(high.minGrams).toBeCloseTo(2 * obeseIbw, 5);
    expect(high.maxGrams).toBeCloseTo(2.5 * obeseIbw, 5);
  });
});
