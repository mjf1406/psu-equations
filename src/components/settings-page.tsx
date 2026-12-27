import { useCalculator } from "@/lib/calculator-context";
import { SettingsPanel } from "@/components/settings-panel";

export function SettingsPage() {
  const { increments, setIncrements } = useCalculator();
  return <SettingsPanel increments={increments} onChange={setIncrements} />;
}
