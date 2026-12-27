import { useMemo } from "react";
import katex from "katex";

type MathBlockProps = {
  latex: string;
  display?: boolean;
};

export function MathBlock({ latex, display = true }: MathBlockProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: "ignore",
      });
    } catch {
      return latex;
    }
  }, [display, latex]);

  return (
    <div
      className="math-block overflow-x-auto text-foreground"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
