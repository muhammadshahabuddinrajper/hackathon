import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="panel-ink p-10 md:p-14 relative overflow-hidden">
      <div className="eyebrow-ink mb-5">{eyebrow}</div>
      <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] text-ink-foreground max-w-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-5 max-w-2xl text-base md:text-lg text-ink-foreground/70">
          {description}
        </p>
      )}
      {children && <div className="mt-8">{children}</div>}
    </section>
  );
}
