import { NavLink, Outlet } from 'react-router-dom';
import { BookOpen, Crosshair, Home, KeyRound, Shield } from 'lucide-react';

const NAV = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/analyzer', label: 'Password Analyzer', icon: KeyRound },
  { to: '/brute-force', label: 'Brute-Force Sim', icon: Crosshair },
  { to: '/guide', label: 'Security Guide', icon: BookOpen },
];

export default function Layout() {
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-white/10 bg-charcoal/80 backdrop-blur-glass md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-neon/15 text-neon animate-pulseGlow">
            <Shield size={20} />
          </div>
          <div>
            <div className="font-bold tracking-tight text-white">PasswordLab</div>
            <div className="text-[11px] text-slate-500">Security & Brute-Force Simulator</div>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible md:pb-0">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-electric/15 text-electric shadow-[inset_0_0_0_1px_rgba(47,184,255,0.35)]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto hidden px-5 py-4 text-[11px] leading-relaxed text-slate-600 md:block">
          Educational use only. All analysis runs locally in your browser. Passwords are never sent or stored.
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-10 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}
