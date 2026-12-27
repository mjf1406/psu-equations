const FIELD_SELECTOR =
  'input[data-slot="input"]:not([disabled]), [data-slot="select-trigger"]:not([disabled]), [data-slot="radio-group-item"]:not([disabled])';

export function focusNextField(current: HTMLElement) {
  const fields = Array.from(document.querySelectorAll<HTMLElement>(FIELD_SELECTOR)).filter(
    (element) => element.tabIndex !== -1 && isVisible(element),
  );

  const currentField = resolveCurrentField(current, fields);
  const index = fields.indexOf(currentField);
  const next = index >= 0 ? fields[index + 1] : undefined;
  next?.focus();
}

function resolveCurrentField(current: HTMLElement, fields: HTMLElement[]) {
  if (fields.includes(current)) {
    return current;
  }

  const radioGroup = current.closest('[data-slot="radio-group"]');
  if (!radioGroup) {
    return current;
  }

  return fields.find((field) => radioGroup.contains(field)) ?? current;
}

function isVisible(element: HTMLElement) {
  return element.getClientRects().length > 0;
}
