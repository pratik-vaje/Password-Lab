import { useEffect, useRef, useState } from 'react';
import { Crosshair, Eye, EyeOff, Pause, Play, RotateCcw, Shuffle, X } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/PageHeader';
import {
  ALPHABETS, type Alphabet, MAX_ENUM, createSimulation, indexToCandidate, keyspace, poolFor,
  stepSimulation, type SimulationState,
} from '../lib/simulation';
import { GUESS_RATES, averageSeconds, formatDuration, formatNumber } from '../lib/passwordAnalysis';

const TICK_MS = 50;
const MAX_SPEED = 1.2e15; // attempts per second
const DEMO_ALPHABET: Alphabet = 'digits';
const DEMO_LENGTH = 6;

/** Builds a simulation either for a user-typed password (its own character types) or a fictional demo. */
function buildSim(userPw: string): SimulationState {
  if (userPw) return createSimulation(poolFor(userPw) ?? '', userPw.length, userPw);
  return createSimulation(ALPHABETS[DEMO_ALPHABET].chars, DEMO_LENGTH);
}

export default function BruteForce() {
  const [speed, setSpeed] = useState(1.2e15); // simulated attempts per second
  const [userPw, setUserPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [sim, setSim] = useState<SimulationState>(() => buildSim(''));
  const [recent, setRecent] = useState<string[]>([]);
  const simRef = useRef(sim);
  simRef.current = sim;

  const usingUser = userPw.length > 0;
  const userPool = usingUser ? poolFor(userPw) : null;
  const userTotal = userPool ? keyspace(userPool, userPw.length) : 0;
  const userNote = !usingUser
    ? null
    : !userPool
      ? 'Only printable ASCII characters can be enumerated here (no emoji or accented letters).'
      : userTotal > MAX_ENUM
        ? `Too large to enumerate in the browser (${formatNumber(userTotal)} combinations). The time estimates below still apply.`
        : null;

  const total = sim.total;

  // Real-time loop: runs only while the simulation is marked running.
  useEffect(() => {
    if (!sim.running) return;
    const id = window.setInterval(() => {
      const batch = Math.max(1, Math.round((speed * TICK_MS) / 1000));
      const next = stepSimulation(simRef.current, batch);
      const shown: string[] = [];
      for (let i = Math.max(0, next.attempts - 6); i < next.attempts; i++) {
        shown.push(indexToCandidate(i, next.chars, next.length));
      }
      setRecent(shown);
      setSim(next);
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [sim.running, speed]);

  const changeUserPw = (pw: string) => {
    setUserPw(pw);
    setRecent([]);
    setSim(buildSim(pw));
  };
  const clearUserPw = () => changeUserPw('');
  const restart = () => {
    setRecent([]);
    setSim(createSimulation(sim.chars, sim.length, sim.target));
  };
  const newDemo = () => {
    setUserPw('');
    setRecent([]);
    setSim(buildSim(''));
  };

  const canStart = sim.enumerable && !sim.found && sim.attempts < sim.total;
  const toggleRun = () => setSim((s) => (canStart || s.running ? { ...s, running: !s.running } : s));

  const pct = total ? (sim.attempts / total) * 100 : 0;
  const chart = sim.history
    .filter((_, i, arr) => i % Math.ceil(arr.length / 120 || 1) === 0)
    .map((h) => ({ attempts: h.attempts, pct: +(h.progress * 100).toFixed(2) }));

  const status = sim.found
    ? 'Password matched'
    : !sim.enumerable
      ? 'Estimate only'
      : sim.running
        ? 'Running'
        : sim.attempts > 0
          ? 'Paused'
          : 'Ready';

  return (
    <>
      <PageHeader
        icon={<Crosshair />}
        title="Brute-Force Simulator"
        subtitle="Watch an exhaustive search walk through candidates. Test a password you type in, or use a generated fictional demo. Everything runs locally in your browser; nothing reaches a server, a real account, or a login page."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass space-y-5 p-6">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="userpw" className="label">Your test password</label>
              {usingUser && (
                <button type="button" onClick={clearUserPw} disabled={sim.running} className="text-xs text-slate-400 hover:text-white disabled:opacity-40">
                  <span className="inline-flex items-center gap-1"><X size={12} /> Clear</span>
                </button>
              )}
            </div>
            <div className="relative mt-2">
              <input
                id="userpw"
                type={showPw ? 'text' : 'password'}
                value={userPw}
                onChange={(e) => changeUserPw(e.target.value)}
                disabled={sim.running}
                autoComplete="off"
                spellCheck={false}
                placeholder="Type a password to crack…"
                className="input pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
              Used only in this page session. Never sent, stored, or logged. Use a throwaway password, not a real one.
            </p>
            {userNote && <p className="mt-2 text-xs text-amber-300">{userNote}</p>}
          </div>


          <div>
            <label htmlFor="speed" className="label">Simulated speed: {formatNumber(speed)} attempts/s</label>
            <input
              id="speed"
              type="range"
              min={0}
              max={1000}
              step={1}
              value={Math.round((Math.log(speed) / Math.log(MAX_SPEED)) * 1000)}
              onChange={(e) => setSpeed(Math.max(1, Math.round(Math.pow(MAX_SPEED, Number(e.target.value) / 1000))))}
              className="mt-3 w-full accent-neon"
            />
            <p className="mt-1 text-[11px] text-slate-600">Logarithmic scale: 1 attempt/s up to 1.20 × 10^15 attempts/s.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={toggleRun} disabled={!sim.running && !canStart}>
              {sim.running ? <Pause size={16} /> : <Play size={16} />}
              {sim.running ? 'Pause' : sim.attempts > 0 ? 'Resume' : 'Start'}
            </button>
            <button className="btn" onClick={restart} disabled={sim.running}>
              <RotateCcw size={16} /> Reset
            </button>
            <button className="btn" onClick={newDemo} disabled={sim.running}>
              <Shuffle size={16} /> New demo password
            </button>
          </div>
          <p className="text-xs text-slate-500">Status: <span className="text-slate-200">{status}</span></p>
        </section>

        <section className="glass space-y-4 p-6 lg:col-span-2">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Keyspace" value={total ? formatNumber(total) : '—'} />
            <Stat label="Attempts" value={formatNumber(sim.attempts)} />
            <Stat label="Progress" value={`${pct.toFixed(1)}%`} />
            <Stat label="Target" value={sim.found ? (usingUser ? 'Matched' : sim.target) : '••••'} />
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-electric to-neon transition-[width] duration-100" style={{ width: `${pct}%` }} />
          </div>

          <div className="rounded-xl border border-white/5 bg-black/50 p-4 font-mono text-sm">
            <div className="mb-2 text-[11px] uppercase tracking-widest text-slate-500">Candidate stream</div>
            <div className="flex flex-wrap gap-2">
              {recent.length === 0 && (
                <span className="text-slate-600">
                  {sim.enumerable ? 'Press Start to begin enumerating candidates…' : 'This keyspace is too large to walk in the browser. See the estimates below.'}
                </span>
              )}
              {recent.map((c, i) => (
                <span
                  key={`${c}-${i}`}
                  className={`rounded-md px-2 py-1 ${i === recent.length - 1 ? 'bg-electric/20 text-electric' : 'bg-white/5 text-slate-400'}`}
                >
                  {c}
                </span>
              ))}
            </div>
            {sim.found && (
              <div className="mt-4 rounded-lg border border-neon/40 bg-neon/10 p-3 text-neon">
                Match found after {formatNumber(sim.attempts)} attempts.
                {usingUser
                  ? ' Your password was matched locally. It is not displayed or stored.'
                  : ' In this demo the target was revealed; real systems never show it.'}
              </div>
            )}
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#39ff88" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#39ff88" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="attempts" stroke="#64748b" fontSize={11} tickFormatter={(v) => formatNumber(v)} />
                <YAxis stroke="#64748b" fontSize={11} unit="%" domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#0f1114', border: '1px solid #ffffff1a', borderRadius: 12 }} />
                <Area type="monotone" dataKey="pct" name="Progress" stroke="#39ff88" fill="url(#g)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass p-6 lg:col-span-3">
          <span className="label">Estimated time to find a random password of this size</span>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Each extra character multiplies the keyspace by the size of the character set. These are theoretical averages
            (half the keyspace) for a random password{usingUser ? ' with the same character types and length as yours' : ''}.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {GUESS_RATES.map((r) => (
              <div key={r.label} className="rounded-xl border border-white/5 bg-black/30 p-4">
                <div className="text-xs text-slate-500">{r.label}</div>
                <div className="mt-1 font-mono text-slate-100">
                  {total ? formatDuration(averageSeconds(total, r.guessesPerSecond)) : '—'}
                </div>
              </div>
            ))}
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
      <div className="mt-1 truncate font-mono text-base text-white" title={value}>{value}</div>
    </div>
  );
}
