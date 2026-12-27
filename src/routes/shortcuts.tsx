import { createFileRoute } from "@tanstack/react-router";
import { ShortcutsPage } from "@/components/shortcuts-page";

export const Route = createFileRoute("/shortcuts")({
  component: ShortcutsPage,
});
