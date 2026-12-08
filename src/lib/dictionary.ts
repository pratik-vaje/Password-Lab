// Dictionary-attack demonstration against FICTIONAL example accounts only.
// Everything runs locally in the browser; no network requests are made.

export const EDUCATIONAL_WORDLIST: string[] = [
  'password', '123456', 'qwerty', 'letmein', 'welcome', 'monkey', 'dragon',
  'sunshine', 'iloveyou', 'football', 'princess', 'shadow', 'master', 'superman',
  'trustno1', 'baseball', 'freedom', 'hello', 'admin', 'batman',
];

export interface DemoAccount {
  username: string;
  password: string; // fictional, for demonstration only
  note: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { username: 'demo_alice', password: 'sunshine', note: 'Common word, no digits' },
  { username: 'demo_bob', password: 'dragon7', note: 'Common word + one digit' },
  { username: 'demo_carol', password: 'Tr0ub4dor&3', note: 'Mixed, but still a known pattern' },
  { username: 'demo_dave', password: 'vX9#qL2!mZ', note: 'Random-looking, not in wordlist' },
];

// Common variations an attacker would try on each word.
const SUFFIXES = ['', '1', '123', '2024', '!'];

export interface DictionaryResult {
  username: string;
  password: string;
  cracked: boolean;
  attemptsUsed: number;
  matchedGuess?: string;
}

/** Generates the candidate list: each word with simple mutations (capitalisation, suffixes). */
export function dictionaryCandidates(words: string[]): string[] {
  const out: string[] = [];
  for (const w of words) {
    for (const base of [w, w[0].toUpperCase() + w.slice(1)]) {
      for (const s of SUFFIXES) out.push(base + s);
    }
  }
  return out;
}

/** Runs the dictionary against each demo account; returns per-account results. */
export function runDictionaryDemo(accounts: DemoAccount[], words: string[]): DictionaryResult[] {
  const candidates = dictionaryCandidates(words);
  return accounts.map((acc) => {
    const idx = candidates.indexOf(acc.password);
    return idx >= 0
      ? { username: acc.username, password: acc.password, cracked: true, attemptsUsed: idx + 1, matchedGuess: candidates[idx] }
      : { username: acc.username, password: acc.password, cracked: false, attemptsUsed: candidates.length };
  });
}

/** Number of guesses an exhaustive search needs in the expected case for a given length/pool. */
export function exhaustiveExpectedGuesses(poolSize: number, length: number): number {
  return Math.pow(poolSize, length) / 2;
}
