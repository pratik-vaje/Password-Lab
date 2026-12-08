// Educational brute-force simulation.
// SAFETY: This engine only works on local browser memory. The target is either a locally generated
// fictional demo password or a password the user types into this page. It has no network access and
// no connection to real accounts, login pages, servers, or password hashes. User-typed passwords are
// kept only in React state for the current page session; they are never sent, stored, or logged.

export const LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const DIGITS = '0123456789';
export const SYMBOLS = ' !"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';

/**
 * Largest keyspace the simulator tracks exactly. Beyond this, JavaScript numbers lose precision,
 * so those lengths show time estimates only. Covers 7 digits (10^7) with room to spare.
 */
export const MAX_ENUM = Number.MAX_SAFE_INTEGER;

export type Alphabet = 'digits' | 'lower' | 'lowerDigits' | 'mixed';

export const ALPHABETS: Record<Alphabet, { label: string; chars: string }> = {
  digits: { label: 'Digits (0–9)', chars: DIGITS },
  lower: { label: 'Lowercase (a–z)', chars: LOWER },
  lowerDigits: { label: 'Lowercase + digits', chars: LOWER + DIGITS },
  mixed: { label: 'Mixed case + digits', chars: LOWER + UPPER + DIGITS },
};

/**
 * Character pool implied by a password's character types (same classes as the analyzer).
 * Returns null if the password contains characters outside printable ASCII.
 */
export function poolFor(password: string): string | null {
  if (!/^[\x20-\x7E]+$/.test(password)) return null;
  let pool = '';
  if (/[a-z]/.test(password)) pool += LOWER;
  if (/[A-Z]/.test(password)) pool += UPPER;
  if (/[0-9]/.test(password)) pool += DIGITS;
  if (/[^a-zA-Z0-9]/.test(password)) pool += SYMBOLS;
  return pool;
}

/** Generates a fictional demonstration password locally with a non-cryptographic RNG. */
export function generateDemoPassword(chars: string, length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

/** Number of possible candidates: base^length. */
export function keyspace(chars: string, length: number): number {
  if (!chars || length <= 0) return 0;
  return Math.pow(chars.length, length);
}

/** Converts a counter into a candidate string in base-N order (like an odometer). */
export function indexToCandidate(index: number, chars: string, length: number): string {
  const base = chars.length;
  let n = index;
  let out = '';
  for (let i = 0; i < length; i++) {
    out = chars[n % base] + out;
    n = Math.floor(n / base);
  }
  return out;
}

/** Position of a password in the base-N enumeration order, or -1 if it uses characters outside chars. */
export function candidateToIndex(password: string, chars: string): number {
  if (!chars) return -1;
  let n = 0;
  for (const c of password) {
    const v = chars.indexOf(c);
    if (v < 0) return -1;
    n = n * chars.length + v;
  }
  return n;
}

export interface SimulationState {
  target: string;
  chars: string;
  length: number;
  targetIndex: number;
  attempts: number;
  total: number;
  enumerable: boolean; // false when the keyspace is too large to walk in the browser
  found: boolean;
  running: boolean;
  history: { attempts: number; progress: number }[];
}

/**
 * Advances the simulation by a batch of attempts. Each attempt is one candidate in the enumeration order.
 * A match is detected by comparing the batch range with the target's index, which gives the same result
 * as checking each candidate one by one, but stays fast at very high simulated speeds.
 */
export function stepSimulation(state: SimulationState, batch: number): SimulationState {
  if (!state.enumerable || state.found || state.attempts >= state.total) {
    return { ...state, running: false };
  }
  const start = state.attempts;
  const end = Math.min(start + Math.max(1, Math.floor(batch)), state.total);
  const hit = state.targetIndex >= start && state.targetIndex < end;
  const attempts = hit ? state.targetIndex + 1 : end;
  const found = hit;
  const progress = attempts / state.total;
  const history = [...state.history, { attempts, progress }].slice(-200);
  return {
    ...state,
    attempts,
    found,
    running: !found && attempts < state.total,
    history,
  };
}

/**
 * Creates a simulation. If no target is given, a fictional demo password is generated.
 * Pass chars = '' to create an estimate-only state.
 */
export function createSimulation(chars: string, length: number, target?: string): SimulationState {
  const pw = target ?? generateDemoPassword(chars, length);
  const total = keyspace(chars, length);
  const targetIndex = candidateToIndex(pw, chars);
  return {
    target: pw,
    chars,
    length,
    targetIndex,
    attempts: 0,
    total,
    enumerable: total > 0 && total <= MAX_ENUM && targetIndex >= 0,
    found: false,
    running: false,
    history: [],
  };
}
