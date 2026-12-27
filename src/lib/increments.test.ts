import { describe, expect, test } from "vite-plus/test";
import {
  applyIncrement,
  defaultIncrements,
  incrementForModifiers,
  mergeIncrements,
  snapToIncrement,
} from "./increments";

describe("increment defaults", () => {
  test("uses integer steps for age and height", () => {
    expect(defaultIncrements.patient.age).toEqual({
      click: 1,
      ctrlClick: 5,
      shiftClick: 10,
      ctrlShiftClick: 25,
    });
    expect(defaultIncrements.patient.heightCm).toEqual(defaultIncrements.patient.age);
  });

  test("uses tenth-precision steps for weight, VE, and Tmax", () => {
    expect(defaultIncrements.patient.weightKg).toEqual({
      click: 0.1,
      ctrlClick: 0.5,
      shiftClick: 1,
      ctrlShiftClick: 5,
    });
    expect(defaultIncrements.psu2003b.ve).toEqual({
      click: 0.1,
      ctrlClick: 0.5,
      shiftClick: 1,
      ctrlShiftClick: 2,
    });
    expect(defaultIncrements.psu2010.tmax).toEqual(defaultIncrements.psu2003b.tmax);
  });
});

describe("increment modifiers", () => {
  const increments = defaultIncrements.patient.age;

  test("selects the matching click amount", () => {
    expect(incrementForModifiers(increments, {})).toBe(1);
    expect(incrementForModifiers(increments, { ctrlKey: true })).toBe(5);
    expect(incrementForModifiers(increments, { metaKey: true })).toBe(5);
    expect(incrementForModifiers(increments, { shiftKey: true })).toBe(10);
    expect(incrementForModifiers(increments, { ctrlKey: true, shiftKey: true })).toBe(25);
    expect(incrementForModifiers(increments, { metaKey: true, shiftKey: true })).toBe(25);
  });
});

describe("decimal snapping", () => {
  test("avoids float drift on tenth steps", () => {
    expect(snapToIncrement(0.1 + 0.2, 0.1)).toBe(0.3);
    expect(applyIncrement({ raw: "0.1", direction: 1, increment: 0.1 })).toBe("0.2");
    expect(applyIncrement({ raw: "80", direction: 1, increment: 0.1 })).toBe("80.1");
  });

  test("starts empty fields at the minimum and clamps to range", () => {
    expect(applyIncrement({ raw: "", direction: 1, increment: 1, min: 15, max: 120 })).toBe("15");
    expect(applyIncrement({ raw: "15", direction: -1, increment: 1, min: 15, max: 120 })).toBe(
      "15",
    );
    expect(applyIncrement({ raw: "39.9", direction: 1, increment: 0.1, min: 0.1, max: 40 })).toBe(
      "40",
    );
  });
});

describe("stored increments", () => {
  test("falls back to defaults for missing or invalid values", () => {
    expect(mergeIncrements(null)).toEqual(defaultIncrements);
    expect(
      mergeIncrements({
        patient: { age: { click: -1, ctrlClick: 8 } },
      }).patient.age,
    ).toEqual({
      click: 1,
      ctrlClick: 8,
      shiftClick: 10,
      ctrlShiftClick: 25,
    });
  });
});
