import { Link } from 'react-router-dom';
import { ArrowRight, Crosshair, KeyRound, ShieldCheck } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import PageHeader from '../components/PageHeader';
import { averageSeconds, formatDuration, formatNumber, GUESS_RATES } from '../lib/passwordAnalysis';

// Reference passwords for a standard, non-personal comparison (not user data).
const REFERENCE = [
  { name: 'password', pool: 26, length: 8 },
  { name: 'Tr0ub4dor&3', pool: 94, length: 11 },
  { name: '8-char mixed', pool: 94, length: 8 },
  { name: '12-char mixed', pool: 94, length: 12 },
  { name: '16-char mixed', pool: 94, length: 16 },
];

export default function Home() {
  // Pool-based entropy estimates for reference passwords (length × log2(pool)).
  const bars = REFERENCE.map((r, i) => ({
    name: r.name,
    bits: +(r.length * Math.log2(r.pool)).toFixed(1),
    color: i === 0 ? '#ff5d5d' : '#39ff88',
  }));

  const ref12 = 12 * Math.log2(94);
  const combos12 = Math.pow(94, 12);

  const cards = [
    { to: '/analyzer', title: 'Password Analyzer', icon: KeyRound, desc: 'Measure length, character variety, and entropy locally.' },
    { to: '/brute-force', title: 'Brute-Force Simulator', icon: Crosshair, desc: 'Watch an exhaustive search over a fictional demo password.' },
    { to: '/guide', title: 'Security Guide', icon: ShieldCheck, desc: 'Hashing, salting, MFA, rate limits, and more.' },
  ];

  return (
    <>
      <PageHeader
        title="Password Security Dashboard"
        subtitle="Learn how guessing attacks work, how length and character variety change the odds, and how to protect your accounts. Everything here is educational and runs locally."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Reference entropy (12 mixed)', value: `${ref12.toFixed(1)} bits` },
          { label: 'Combinations (12 mixed)', value: formatNumber(combos12) },
          { label: 'Avg. offline GPU time (12 mixed)', value: formatDuration(averageSeconds(combos12, GUESS_RATES[2].guessesPerSecond)) },
          { label: 'Attack model', value: 'Offline, 100B/s' },
        ].map((k) => (
          <div key={k.label} className="glass p-5 animate-fadeUp">
            <div className="text-xs uppercase tracking-wider text-slate-500">{k.label}</div>
            <div className="mt-2 font-mono text-xl text-white">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="glass p-6 lg:col-span-3">
          <span className="label">Entropy of reference passwords (bits)</span>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bars} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: '#0f1114', border: '1px solid #ffffff1a', borderRadius: 12 }} />
                <Bar dataKey="bits" name="Entropy (bits)" radius={[6, 6, 0, 0]}>
                  {bars.map((b) => <Cell key={b.name} fill={b.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Each extra bit doubles the attacker's work. The “password” entry is common-word and scores as very weak in practice.
          </p>
        </section>

        <section className="glass p-6 lg:col-span-2">
          <span className="label">Security recommendations</span>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li>• Use 16+ character passphrases, unique per site.</li>
            <li>• Store passwords in a reputable password manager.</li>
            <li>• Turn on MFA (authenticator app or passkey) everywhere.</li>
            <li>• Never reuse a password across services.</li>
            <li>• Check whether a service supports rate limiting and lockouts.</li>
          </ul>
          <div className="mt-6 space-y-2">
            {cards.map((c) => (
              <Link key={c.to} to={c.to} className="group flex items-center gap-3 rounded-xl border border-white/5 bg-black/30 p-3 transition hover:border-electric/40">
                <c.icon size={18} className="text-electric" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-100">{c.title}</div>
                  <div className="text-xs text-slate-500">{c.desc}</div>
                </div>
                <ArrowRight size={16} className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-neon" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
