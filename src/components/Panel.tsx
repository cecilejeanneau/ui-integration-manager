import type { ReactNode } from "react";

type PanelProps = {
  className?: string;
  children: ReactNode;
};

export function Panel({ className = "", children }: PanelProps) {
  return (
    <section
      className={`rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-950/25 backdrop-blur-xl ${className}`}
    >
      {children}
    </section>
  );
}