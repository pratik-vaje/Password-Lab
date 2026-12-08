import type { ReactNode } from 'react';

export default function PageHeader({ title, subtitle, icon }: { title: string; subtitle: string; icon?: ReactNode }) {
  return (
    <header className="mb-8 animate-fadeUp">
      <div className="flex items-center gap-3">
        {icon && <div className="text-neon">{icon}</div>}
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">{title}</h1>
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">{subtitle}</p>
    </header>
  );
}
