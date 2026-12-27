export type IncrementModifiers = {
  click: number;
  ctrlClick: number;
  shiftClick: number;
  ctrlShiftClick: number;
};

export type IncrementSettings = {
  patient: {
    age: IncrementModifiers;
    heightCm: IncrementModifiers;
    weightKg: IncrementModifiers;
  };
  psu2003b: {
    ve: IncrementModifiers;
    tmax: IncrementModifiers;
  };
  psu2010: {
    ve: IncrementModifiers;
    tmax: IncrementModifiers;
  };
};

export type ModifierKeys = {
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
};

export const INCREMENT_STORAGE_KEY = "psu-equations-increments";

const integerIncrements: IncrementModifiers = {
  click: 1,
  ctrlClick: 5,
  shiftClick: 10,
  ctrlShiftClick: 25,
};

const tenthIncrements: IncrementModifiers = {
  click: 0.1,
  ctrlClick: 0.5,
  shiftClick: 1,
  ctrlShiftClick: 2,
};

export const defaultIncrements: IncrementSettings = {
  patient: {
    age: { ...integerIncrements },
    heightCm: { ...integerIncrements },
    weightKg: { click: 0.1, ctrlClick: 0.5, shiftClick: 1, ctrlShiftClick: 5 },
  },
  psu2003b: {
    ve: { ...tenthIncrements },
    tmax: { ...tenthIncrements },
  },
  psu2010: {
    ve: { ...tenthIncrements },
    tmax: { ...tenthIncrements },
  },
};

export function incrementForModifiers(
  increments: IncrementModifiers,
  modifiers: ModifierKeys,
): number {
  const ctrl = Boolean(modifiers.ctrlKey || modifiers.metaKey);
  const shift = Boolean(modifiers.shiftKey);

  if (ctrl && shift) {
    return increments.ctrlShiftClick;
  }

  if (ctrl) {
    return increments.ctrlClick;
  }

  if (shift) {
    return increments.shiftClick;
  }

  return increments.click;
}

export function decimalPlaces(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  const text = String(value);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
}

export function snapToIncrement(value: number, increment: number): number {
  if (!Number.isFinite(value)) {
    return value;
  }

  if (!Number.isFinite(increment) || increment <= 0) {
    return value;
  }

  return Number(value.toFixed(decimalPlaces(increment)));
}

export function formatSteppedValue(value: number, increment: number): string {
  return String(snapToIncrement(value, increment));
}

export function applyIncrement({
  raw,
  direction,
  increment,
  min,
  max,
}: {
  raw: string;
  direction: 1 | -1;
  increment: number;
  min?: number;
  max?: number;
}): string {
  const parsed = Number(raw);
  const hasValue = raw.trim() !== "" && Number.isFinite(parsed);
  const start = min ?? 0;
  const next = hasValue ? parsed + direction * increment : start;
  const clamped = clamp(next, min, max);
  return formatSteppedValue(clamped, increment);
}

export function loadIncrements(
  storage: Pick<Storage, "getItem"> | null = getStorage(),
): IncrementSettings {
  if (!storage) {
    return cloneIncrements(defaultIncrements);
  }

  try {
    const raw = storage.getItem(INCREMENT_STORAGE_KEY);
    if (!raw) {
      return cloneIncrements(defaultIncrements);
    }

    return mergeIncrements(JSON.parse(raw) as unknown);
  } catch {
    return cloneIncrements(defaultIncrements);
  }
}

export function saveIncrements(
  settings: IncrementSettings,
  storage: Pick<Storage, "setItem"> | null = getStorage(),
): void {
  storage?.setItem(INCREMENT_STORAGE_KEY, JSON.stringify(settings));
}

export function mergeIncrements(value: unknown): IncrementSettings {
  const source = isRecord(value) ? value : {};
  const patient = isRecord(source.patient) ? source.patient : {};
  const psu2003b = isRecord(source.psu2003b) ? source.psu2003b : {};
  const psu2010 = isRecord(source.psu2010) ? source.psu2010 : {};

  return {
    patient: {
      age: mergeModifiers(patient.age, defaultIncrements.patient.age),
      heightCm: mergeModifiers(patient.heightCm, defaultIncrements.patient.heightCm),
      weightKg: mergeModifiers(patient.weightKg, defaultIncrements.patient.weightKg),
    },
    psu2003b: {
      ve: mergeModifiers(psu2003b.ve, defaultIncrements.psu2003b.ve),
      tmax: mergeModifiers(psu2003b.tmax, defaultIncrements.psu2003b.tmax),
    },
    psu2010: {
      ve: mergeModifiers(psu2010.ve, defaultIncrements.psu2010.ve),
      tmax: mergeModifiers(psu2010.tmax, defaultIncrements.psu2010.tmax),
    },
  };
}

export function cloneIncrements(settings: IncrementSettings): IncrementSettings {
  return mergeIncrements(settings);
}

function mergeModifiers(value: unknown, fallback: IncrementModifiers): IncrementModifiers {
  const source = isRecord(value) ? value : {};

  return {
    click: positiveNumber(source.click, fallback.click),
    ctrlClick: positiveNumber(source.ctrlClick, fallback.ctrlClick),
    shiftClick: positiveNumber(source.shiftClick, fallback.shiftClick),
    ctrlShiftClick: positiveNumber(source.ctrlShiftClick, fallback.ctrlShiftClick),
  };
}

function positiveNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback;
}

function clamp(value: number, min?: number, max?: number): number {
  let next = value;
  if (min !== undefined) {
    next = Math.max(min, next);
  }
  if (max !== undefined) {
    next = Math.min(max, next);
  }
  return next;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
