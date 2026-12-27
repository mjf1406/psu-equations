import type { ComponentProps, KeyboardEvent, MouseEvent } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { focusNextField } from "@/lib/focus-next-field";
import {
  applyIncrement,
  incrementForModifiers,
  type IncrementModifiers,
} from "@/lib/increments";

type NumberInputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"
> & {
  value: string;
  onChange: (value: string) => void;
  increments: IncrementModifiers;
  min?: number;
  max?: number;
  inputClassName?: string;
};

function NumberInput({
  value,
  onChange,
  increments,
  min,
  max,
  disabled,
  className,
  inputClassName,
  onKeyDown,
  ...props
}: NumberInputProps) {
  const numericValue = Number(value);
  const hasValue = value.trim() !== "" && Number.isFinite(numericValue);

  function stepBy(event: MouseEvent<HTMLButtonElement>, direction: 1 | -1) {
    event.preventDefault();
    if (disabled) {
      return;
    }

    onChange(
      applyIncrement({
        raw: value,
        direction,
        increment: incrementForModifiers(increments, event),
        min,
        max,
      }),
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    focusNextField(event.currentTarget);
  }

  return (
    <div data-slot="number-input" className={cn("flex w-full items-center gap-1", className)}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        tabIndex={-1}
        disabled={disabled || (min !== undefined && hasValue && numericValue <= min)}
        aria-label="Decrease"
        className="shrink-0"
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => stepBy(event, -1)}
      >
        <Minus />
      </Button>
      <Input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "min-w-0 flex-1 text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          inputClassName,
        )}
        {...props}
        onKeyDown={handleKeyDown}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        tabIndex={-1}
        disabled={disabled || (max !== undefined && hasValue && numericValue >= max)}
        aria-label="Increase"
        className="shrink-0"
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => stepBy(event, 1)}
      >
        <Plus />
      </Button>
    </div>
  );
}

export { NumberInput };
