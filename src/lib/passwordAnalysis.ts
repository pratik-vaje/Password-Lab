// Pure, local-only password analysis. Nothing here performs I/O or networking.
// The password string is never stored, logged, or sent anywhere.

export const CHARSETS = {
  lower: { label: 'Lowercase', size: 26, test: (c: string) => /[a-z]/.test(c) },
  upper: { label: 'Uppercase', size: 26, test: (c: string) => /[A-Z]/.test(c) },
  digit: { label: 'Digits', size: 10, test: (c: string) => /[0-9]/.test(c) },
  symbol: { label: 'Symbols', size: 33, test: (c: string) => /[^a-zA-Z0-9]/.test(c) },
} as const;

export type CharsetKey = keyof typeof CHARSETS;

// Small illustrative list of very common passwords / words. Used to flag predictable choices.
export const COMMON_WORDS = [
  'password', 'letmein', 'welcome', 'monkey', 'dragon', 'sunshine', 'qwerty',
  'iloveyou', 'admin', 'football', 'princess', 'shadow', 'master', 'hello',
  'freedom', 'whatever', 'trustno1', 'baseball', 'superman', 'batman',
];

export type StrengthLabel = 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';

export interface PasswordReport {
  length: number;
  present: Record<CharsetKey, boolean>;
  poolSize: number;
  entropyBits: number;
  isCommon: boolean;
  score: 0 | 1 | 2 | 3 | 4;
  label: StrengthLabel;
  combinations: number;
  suggestions: string[];
}

export function analyzePassword(password: string): PasswordReport {
  const length = password.length;
  const present = {} as Record<CharsetKey, boolean>;
  (Object.keys(CHARSETS) as CharsetKey[]).forEach((key) => {
    present[key] = length > 0 && [...password].some((c) => CHARSETS[key].test(c));
  });

  const poolSize = (Object.keys(CHARSETS) as CharsetKey[])
    .filter((k) => present[k])
    .reduce((sum, k) => sum + CHARSETS[k].size, 0);

  // Entropy of a random password drawn uniformly from the observed character pool.
  let entropyBits = poolSize > 1 && length > 0 ? length * Math.log2(poolSize) : 0;

  const lowered = password.toLowerCase();
  const isCommon = length > 0 && COMMON_WORDS.some((w) => lowered.includes(w));
  if (isCommon) {
    // Predictable content is guessed by dictionary attacks long before brute force,
    // so cap the effective entropy.
    entropyBits = Math.min(entropyBits, 20);
  }

  const score = scoreFromEntropy(entropyBits);
  const combinations = poolSize > 1 && length > 0 ? Math.pow(poolSize, length) : 0;

  return {
    length,
    present,
    poolSize,
    entropyBits,
    isCommon,
    score,
    label: LABELS[score],
    combinations,
    suggestions: buildSuggestions(password, present, isCommon),
  };
}

const LABELS: StrengthLabel[] = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];

function scoreFromEntropy(bits: number): 0 | 1 | 2 | 3 | 4 {
  if (bits < 28) return 0;
  if (bits < 36) return 1;
  if (bits < 60) return 2;
  if (bits < 80) return 3;
  return 4;
}

function buildSuggestions(
  password: string,
  present: Record<CharsetKey, boolean>,
  isCommon: boolean,
): string[] {
  const tips: string[] = [];
  if (password.length === 0) return ['Type a password to see personalised suggestions.'];
  if (password.length < 12) tips.push('Use at least 12 characters; length is the single biggest factor.');
  if (password.length < 16) tips.push('Passphrases of 16+ characters are strong and easy to remember.');
  if (!present.lower) tips.push('Add lowercase letters.');
  if (!present.upper) tips.push('Add uppercase letters.');
  if (!present.digit) tips.push('Add numbers.');
  if (!present.symbol) tips.push('Add symbols such as ! ? # @ %.');
  if (isCommon) tips.push('Avoid common words or famous names; attackers try them first.');
  if (/(.)\1{2,}/.test(password)) tips.push('Avoid repeated characters such as "aaa" or "111".');
  if (/^[A-Za-z]+[0-9]{1,4}$/.test(password)) tips.push('A word followed by digits is a predictable pattern. Mix characters throughout.');
  if (tips.length === 0) tips.push('Looks good. Use a unique password per site and enable MFA.');
  return tips;
}

// ---- Shared helpers used by the simulator and dashboard ----

export type GuessRate = { label: string; guessesPerSecond: number };

export const GUESS_RATES: GuessRate[] = [
  { label: 'Online, throttled (100/s)', guessesPerSecond: 1e2 },
  { label: 'Offline CPU (1 billion/s)', guessesPerSecond: 1e9 },
  { label: 'Offline GPU rig (100 billion/s)', guessesPerSecond: 1e11 },
  { label: 'Hypothetical extreme (1.2 × 10^20/s)', guessesPerSecond: 1.2e20 },
];

/** Average time to find a random password: half the keyspace divided by guess rate. */
export function averageSeconds(combinations: number, guessesPerSecond: number): number {
  if (combinations <= 0 || guessesPerSecond <= 0) return 0;
  return combinations / 2 / guessesPerSecond;
}

export function formatDuration(seconds: number): string {
  if (!isFinite(seconds)) return 'Effectively unlimited';
  if (seconds < 1) return 'Under 1 second';
  const units: [string, number][] = [
    ['years', 31_557_600],
    ['days', 86_400],
    ['hours', 3_600],
    ['minutes', 60],
    ['seconds', 1],
  ];
  for (const [name, size] of units) {
    if (seconds >= size) {
      const value = seconds / size;
      if (value > 1e6) return `~${value.toExponential(1)} ${name}`;
      return `~${value >= 100 ? Math.round(value).toLocaleString() : value.toFixed(1)} ${name}`;
    }
  }
  return `${seconds.toFixed(1)} seconds`;
}

export function formatNumber(n: number): string {
  if (!isFinite(n)) return '∞';
  if (n < 1e6) return Math.round(n).toLocaleString();
  return n.toExponential(2).replace('e+', ' × 10^');
}
