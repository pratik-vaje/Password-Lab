import { useMemo, useState } from 'react';
import { Skull, Play, RotateCcw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import PageHeader from '../components/PageHeader';
import {
  DEMO_ACCOUNTS, EDUCATIONAL_WORDLIST, dictionaryCandidates, exhaustiveExpectedGuesses, runDictionaryDemo,
} from '../lib/dictionary';
import { formatNumber } from '../lib/passwordAnalysis';

export default function Dictionary() {
  const [ran, setRan] = useState(false);
  const [shownIdx, setShownIdx] = useState(0);
  const candidates = useMemo(() => dictionaryCandidates(EDUCATIONAL_WORDLIST), []);
  const results = useMemo(() => runDictionaryDemo(DEMO_ACCOUNTS, EDUCATIONAL_WORDLIST), []);

  const chartData = results.map((r) => ({
    name: r.username,
    dictionary: r.attemptsUsed,
    exhaustive: Math.round(exhaustiveExpectedGuesses(36, r.password.length)),
  }));

  return (
    <>
      <PageHeader
        icon={<Skull />}
        title="Dictionary Attack Demo"
        subtitle="Attackers rarely start with every possible password. They try likely words and common variations first. This demo runs a small wordlist against fictional example accounts, all inside your browser."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass space-y-4 p-6 lg:col-span-1">
          <span className="label">Built-in wordlist ({EDUCATIONAL_WORDLIST.length} words)</span>
          <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto pr-1">
            {EDUCATIONAL_WORDLIST.map((w) => (
              <span key={w} className="rounded-md bg-white/5 px-2 py-1 font-mono text-xs text-slate-300">{w}</span>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Each word is also tried capitalised and with common suffixes (digits, “!”, “2024”), producing{' '}
            <span className="text-slate-200">{formatNumber(candidates.length)}</span> candidates.
          </p>
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={() => { setRan(true); setShownIdx(0); }}>
              <Play size={16} /> Run dictionary
            </button>
            <button className="btn" onClick={() => { setRan(false); setShownIdx(0); }}>
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </section>

        <section className="glass space-y-4 p-6 lg:col-span-2">
          <span className="label">Fictional demo accounts</span>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Account</th>
                  <th className="py-2 pr-4">Password</th>
                  <th className="py-2 pr-4">Result</th>
                  <th className="py-2">Attempts</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => {
                  const visible = ran;
                  return (
                    <tr key={r.username} className="border-t border-white/5">
                      <td className="py-3 pr-4 font-mono text-slate-200">{r.username}</td>
                      <td className="py-3 pr-4 font-mono text-slate-400">{visible ? r.password : '••••••••'}</td>
                      <td className="py-3 pr-4">
                        {!visible ? (
                          <span className="text-slate-600">Not tested</span>
                        ) : r.cracked ? (
                          <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-xs text-red-300">Guessed</span>
                        ) : (
                          <span className="rounded-full bg-neon/15 px-2 py-0.5 text-xs text-neon">Not in wordlist</span>
                        )}
                      </td>
                      <td className="py-3 font-mono text-slate-300">
                        {visible ? formatNumber(r.attemptsUsed) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {ran && (
            <div className="rounded-xl border border-white/5 bg-black/50 p-4">
              <div className="mb-2 text-[11px] uppercase tracking-widest text-slate-500">Guess log (first 12 candidates)</div>
              <div className="flex flex-wrap gap-2 font-mono text-xs">
                {candidates.slice(0, 12).map((c, i) => (
                  <span
                    key={c}
                    className={`rounded px-2 py-1 ${i === shownIdx ? 'bg-electric/20 text-electric' : 'bg-white/5 text-slate-500'}`}
                    onMouseEnter={() => setShownIdx(i)}
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="glass p-6 lg:col-span-3">
          <span className="label">Dictionary vs. exhaustive guessing (attempts)</span>
          <p className="mt-2 text-xs text-slate-500">
            Exhaustive figures are the average expected guesses for a random password of the same length over a 36-character set.
            Dictionary figures are the attempts this demo needed.
          </p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={11} scale="log" domain={[1, 'auto']} allowDataOverflow tickFormatter={(v) => formatNumber(v)} />
                <Tooltip contentStyle={{ background: '#0f1114', border: '1px solid #ffffff1a', borderRadius: 12 }} formatter={(v) => formatNumber(Number(v))} />
                <Legend />
                <Bar dataKey="dictionary" name="Dictionary attempts" fill="#39ff88" radius={[6, 6, 0, 0]} />
                <Bar dataKey="exhaustive" name="Exhaustive (expected)" fill="#2fb8ff" fillOpacity={0.5} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3 text-sm text-slate-400">
            <Tip title="Why predictable passwords are weak" body="Words, names, and common patterns (Password1!) appear in every attacker's list, so they fall in seconds." />
            <Tip title="Why length beats cleverness" body="Adding characters to a random string multiplies the search space. Four random words are harder than one 'clever' word." />
            <Tip title="What defends against it" body="Unique, random-looking passphrases, a password manager, MFA, and rate limits that slow automated guessing." />
          </div>
        </section>
      </div>
    </>
  );
}

function Tip({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-black/30 p-4">
      <div className="font-semibold text-slate-100">{title}</div>
      <p className="mt-1 leading-relaxed">{body}</p>
    </div>
  );
}
