import type { ReactNode } from "react";

interface DocumentSectionProps {
  id: string;
  title: string;
  introduction?: string;
  children: ReactNode;
}

export function DocumentSection({ id, title, introduction, children }: DocumentSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="scroll-mt-24 py-16">
      <h2 id={`${id}-titulo`} className="text-4xl font-light tracking-tight md:text-5xl">
        {title}
      </h2>
      {introduction && <p className="mt-4 max-w-prose text-lg text-haze">{introduction}</p>}
      <div className="mt-10">{children}</div>
    </section>
  );
}
