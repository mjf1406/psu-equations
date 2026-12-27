import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { CalculatorProvider } from "@/components/calculator-provider";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";

const navItems = [
  { to: "/", label: "Calculator" },
  { to: "/settings", label: "Settings" },
  { to: "/shortcuts", label: "Shortcuts" },
] as const;

export function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <CalculatorProvider>
      <div className="min-h-svh bg-background text-foreground">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
          <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
            <div className="min-w-[min(100%,18rem)] flex-1 space-y-1">
              <p className="text-xs font-medium tracking-wide text-primary uppercase">
                Clinical nutrition
              </p>
              <h1 className="font-heading text-2xl font-medium sm:text-3xl">
                Dietitian Equation Calculator
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground">
                Client-side estimates for mechanically ventilated and protein calculations. Open
                Show work on a result to check the substituted equation before use.
              </p>
            </div>
            <nav className="ml-auto flex shrink-0 items-center gap-2" aria-label="Pages">
              {navItems.map((item) => {
                const current = pathname === item.to;
                return (
                  <Button key={item.to} variant={current ? "secondary" : "outline"} asChild>
                    <Link to={item.to} aria-current={current ? "page" : undefined}>
                      {item.label}
                    </Link>
                  </Button>
                );
              })}
              <ModeToggle />
            </nav>
          </header>
          <Outlet />
        </div>
      </div>
    </CalculatorProvider>
  );
}
