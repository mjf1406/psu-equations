import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const fieldOrder = [
  "Age",
  "Sex",
  "Height",
  "Weight",
  "Minute ventilation (VE)",
  "Max temperature (Tmax)",
] as const;

export function ShortcutsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shortcuts and quick tips</CardTitle>
        <CardDescription>
          Keyboard entry, tabbing, Enter, and the other controls that speed up a calculation.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <TipSection
          title="Moving through the form"
          description="Tab follows the page order. Enter jumps ahead through the calculation fields."
        >
          <ShortcutTable
            rows={[
              {
                keys: ["Tab"],
                action: "Move to the next control, including header links, fields, equation tabs, and Show work.",
              },
              {
                keys: ["Shift", "Tab"],
                action: "Move to the previous control.",
              },
              {
                keys: ["Enter"],
                action:
                  "On a number field, move to the next input or the Sex radios. Plus and minus buttons stay out of this path.",
              },
            ]}
          />
          <p className="text-sm text-muted-foreground">
            Enter walks Age → Sex → Height → Weight, then VE and Tmax on the current Penn State tab.
            After Tmax, or after Weight on Protein Needs, focus stays on that field. Tab still reaches
            the equation tabs, Show work, and the header.
          </p>
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {fieldOrder.map((label, index) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2 text-sm ring-1 ring-foreground/10"
              >
                <span className="font-medium text-muted-foreground tabular-nums">{index + 1}.</span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
        </TipSection>

        <Separator />

        <TipSection
          title="Sex"
          description="The Sex radios accept a letter shortcut, then advance to Height."
        >
          <ShortcutTable
            rows={[
              {
                keys: ["M"],
                action: "Select Male and move to Height.",
              },
              {
                keys: ["F"],
                action: "Select Female and move to Height.",
              },
              {
                keys: ["Enter"],
                action: "Move to Height.",
              },
              {
                keys: ["Space"],
                action: "Select the focused option.",
              },
              {
                keys: ["←", "→", "↑", "↓"],
                keyJoin: "or",
                action: "Move between Male and Female.",
              },
            ]}
          />
        </TipSection>

        <Separator />

        <TipSection
          title="Number fields"
          description="Type a value, or use the plus and minus buttons. Increment sizes live on Settings."
        >
          <ShortcutTable
            keyHeader="Control"
            rows={[
              {
                keys: ["Click"],
                action: "Plus or minus changes the value by the Click increment for that field.",
              },
              {
                keys: ["Ctrl", "Click"],
                action: "Use the Ctrl + Click increment. On a Mac, Cmd works the same way.",
              },
              {
                keys: ["Shift", "Click"],
                action: "Use the Shift + Click increment.",
              },
              {
                keys: ["Ctrl", "Shift", "Click"],
                action: "Use the Ctrl + Shift + Click increment. Cmd + Shift works on a Mac.",
              },
            ]}
          />
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Tab skips the plus and minus buttons, so keyboard entry stays on the value.</li>
            <li>An empty field starts at that field’s minimum on the first plus or minus click.</li>
            <li>Values stay inside each field’s allowed range.</li>
            <li>On Settings, Enter also moves to the next increment field.</li>
          </ul>
        </TipSection>

        <Separator />

        <TipSection
          title="Equation tabs and results"
          description="Patient values stay filled while you switch equations."
        >
          <ShortcutTable
            rows={[
              {
                keys: ["Tab"],
                action: "Reach the PSU 2003b, PSU 2010, and Protein Needs tabs.",
              },
              {
                keys: ["←", "→"],
                keyJoin: "or",
                action: "Switch equation tabs while a tab is focused.",
              },
              {
                keys: ["Enter"],
                action: "Open or close Show work when that control is focused. Space does the same.",
              },
            ]}
          />
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Enter the patient panel once. Every equation tab reuses age, sex, height, and weight.</li>
            <li>VE and Tmax are shared between Penn State 2003b and Penn State 2010.</li>
            <li>Protein Needs uses only the patient panel.</li>
            <li>
              Clear all inputs, above the patient card and at the bottom of the calculator, empties age,
              sex, height, weight, VE, and Tmax.
            </li>
            <li>TBC = to be calculated: BMI, Hamwi IBW, and Mifflin-St Jeor appear after age, sex, height, and weight are valid.</li>
            <li>Each result keeps the substituted equation behind Show work so it can be checked before use.</li>
            <li>
              A warning appears when the patient is outside the intended group for that Penn State
              equation. The result still shows so it can be compared.
            </li>
          </ul>
        </TipSection>

        <Separator />

        <TipSection title="Other tips">
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Use metric units: age in years, height in centimeters, weight in kilograms.</li>
            <li>Results update as soon as each required value is valid.</li>
            <li>Increment settings are saved in this browser and apply the next time you open the calculator.</li>
            <li>The theme button offers Light, Dark, and System.</li>
            <li>Settings is where you change how far each plus or minus click moves a value.</li>
          </ul>
        </TipSection>
      </CardContent>
    </Card>
  );
}

function TipSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-heading text-sm font-medium">{title}</h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

function ShortcutTable({
  keyHeader = "Keys",
  rows,
}: {
  keyHeader?: string;
  rows: { keys: string[]; keyJoin?: "plus" | "or"; action: string }[];
}) {
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-xs tracking-wide text-muted-foreground uppercase">
          <tr>
            <th className="w-[11rem] px-3 py-2 font-medium sm:w-[14rem]">{keyHeader}</th>
            <th className="px-3 py-2 font-medium">What it does</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.keys.join("-")}-${row.action}`} className="border-t border-border/70">
              <td className="px-3 py-2 align-top">
                <span className="flex flex-wrap items-center gap-1">
                  {row.keys.map((key, index) => (
                    <span key={`${key}-${index}`} className="flex items-center gap-1">
                      {index > 0 ? (
                        <span className="text-muted-foreground">
                          {row.keyJoin === "or" ? "or" : "+"}
                        </span>
                      ) : null}
                      <Kbd>{key}</Kbd>
                    </span>
                  ))}
                </span>
              </td>
              <td className="px-3 py-2 align-top text-muted-foreground">{row.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-6 items-center justify-center rounded-md border border-border bg-background px-1.5 py-0.5 font-sans text-xs font-medium text-foreground shadow-xs">
      {children}
    </kbd>
  );
}
