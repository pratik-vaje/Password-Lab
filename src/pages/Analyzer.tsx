import { useMemo, useState } from 'react';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/PageHeader';
import { CHARSETS, analyzePassword, formatNumber, GUESS_RATES, averageSeconds, formatDuration } from '../lib/passwordAnalysis';

const METER_COLORS = ['bg-red-500', 'bg-orange-500', 'bg-yellow-400', 'bg-lime-400', 'bg-neon'];

export default function Analyzer() {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  // Analysis is computed locally on every keystroke. The value is never persisted or transmitted.
  const report = useMemo(() => analyzePassword(password), [password]);
  const chartData = (Object.keys(CHARSETS) as (keyof typeof CHARSETS)[]).map((k) => ({
    name: CHARSETS[k].label,
    size: CHARSETS[k].size,
    used: report.present[k] ? CHARSETS[k].size : 0,
  }));

  return (
    <>
      <PageHeader
        icon={<KeyRound />}
        title="Password Strength Analyzer"
        subtitle="Type a password to measure its length, character variety, and estimated entropy. Analysis runs entirely in your browser; nothing you type leaves this page."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="glass space-y-6 p-6 lg:col-span-3">
          <div>
            <label htmlFor="pw" className="label">Password to test</label>
            <div className="relative mt-2">
              <input
                id="pw"
                type={visible ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="Type a password…"
                className="input pr-12"
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between">
              <span className="label">Strength</span>
              <span className="text-sm font-semibold text-white">{password ? report.label : '—'}</span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1.5" role="meter" aria-valuenow={report.score} aria-valuemin={0} aria-valuemax={4}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    password && i <= report.score ? METER_COLORS[report.score] : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Length" value={String(report.length)} />
            <Stat label="Entropy" value={`${report.entropyBits.toFixed(1)} bits`} />
            <Stat label="Pool size" value={String(report.poolSize)} />
            <Stat label="Combinations" value={report.combinations ? formatNumber(report.combinations) : '0'} />
          </div>

          <div>
            <span className="label">Character types</span>
            <div className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(CHARSETS) as (keyof typeof CHARSETS)[]).map((k) => (
                <span
                  key={k}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    report.present[k]
                      ? 'border-neon/40 bg-neon/10 text-neon'
                      : 'border-white/10 text-slate-500'
                  }`}
                >
                  {CHARSETS[k].label}
                </span>
              ))}
              {report.isCommon && (
                <span className="rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs text-red-300">
                  Contains a common word
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="glass space-y-5 p-6 lg:col-span-2">
          <div>
            <span className="label">Suggestions</span>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              {report.suggestions.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="text-electric">›</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="label">Estimated average crack time (brute force)</span>
            <ul className="mt-3 space-y-2 text-sm">
              {GUESS_RATES.map((r) => (
                <li key={r.label} className="flex justify-between gap-3 border-b border-white/5 pb-2">
                  <span className="text-slate-400">{r.label}</span>
                  <span className="font-mono text-slate-100">
                    {report.combinations
                      ? formatDuration(averageSeconds(report.combinations, r.guessesPerSecond))
                      : '—'}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-slate-600">
              Theoretical estimates for a random password; real attacks depend on hashing, rate limits, and luck.
            </p>
          </div>
        </section>

        <section className="glass p-6 lg:col-span-5">
          <span className="label">Character set size by type</span>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0f1114', border: '1px solid #ffffff1a', borderRadius: 12 }} />
                <Bar dataKey="size" name="Possible characters" fill="#2fb8ff" fillOpacity={0.25} radius={[6, 6, 0, 0]} />
                <Bar dataKey="used" name="Used in password" fill="#39ff88" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-black/30 p-3">
      <div className="text-[11px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 truncate font-mono text-lg text-white" title={value}>{value}</div>
    </div>
  );
}
