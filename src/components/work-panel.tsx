import { MathBlock } from "@/components/math-block";
import type { WorkStep } from "@/lib/calculations";

type WorkPanelProps = {
  title?: string;
  steps: WorkStep[];
};

export function WorkPanel({ title = "Show work", steps }: WorkPanelProps) {
  return (
    <section className="space-y-3 rounded-xl bg-muted/60 p-4 ring-1 ring-foreground/10">
      <h3 className="font-heading text-sm font-medium">{title}</h3>
      <ol className="space-y-4">
        {steps.map((step, index) => (
          <li key={`${step.label}-${index}`} className="space-y-1">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {index + 1}. {step.label}
            </p>
            <MathBlock latex={step.latex} />
          </li>
        ))}
      </ol>
    </section>
  );
}
