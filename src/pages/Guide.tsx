import { BookOpen } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import About from './About';

const TOPICS = [
  {
    title: 'What is a brute-force attack?',
    body: 'A brute-force attack tries every possible combination until one matches. Its cost grows exponentially with length and character-set size, which is why length matters most.',
  },
  {
    title: 'What is a dictionary attack?',
    body: 'Instead of every combination, the attacker tries a list of likely passwords: common words, names, leaked passwords, and simple variations such as “Password1!”. It is usually far faster than brute force.',
  },
  {
    title: 'What is password entropy?',
    body: 'Entropy measures unpredictability in bits: length × log₂(pool size) for random passwords. Each extra bit doubles the guessing work. Human-chosen passwords often have much less entropy than they appear to.',
  },
  {
    title: 'What is a rainbow table?',
    body: 'A precomputed table mapping common plaintext passwords to their hashes. It trades storage for speed. Salting and slow hashing make rainbow tables practically useless.',
  },
  {
    title: 'What is password hashing?',
    body: 'Services should store a one-way hash of your password, never the password itself. Use slow, purpose-built algorithms such as bcrypt, scrypt, Argon2, or PBKDF2.',
  },
  {
    title: 'What is salting?',
    body: 'A salt is a random value added to each password before hashing. Two users with the same password get different hashes, which defeats precomputed tables and forces attackers to crack each hash separately.',
  },
  {
    title: 'What is MFA?',
    body: 'Multi-factor authentication requires something beyond the password: an authenticator app code, a hardware key, or a passkey. Even a cracked password alone is not enough to log in.',
  },
  {
    title: 'How do rate limits and lockouts help?',
    body: 'Rate limits slow repeated login attempts per account and per IP address. Temporary lockouts or increasing delays stop automated guessing while still letting legitimate users recover access.',
  },
];

export default function Guide() {
  return (
    <>
      <PageHeader
        icon={<BookOpen />}
        title="Password Security Guide"
        subtitle="Core concepts behind password attacks and the defences that stop them. Each topic is written for learners and does not include attack instructions."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {TOPICS.map((t, i) => (
          <article key={t.title} className="glass p-6 animate-fadeUp" style={{ animationDelay: `${i * 40}ms` }}>
            <div className="mb-2 font-mono text-xs text-neon">0{i + 1}</div>
            <h2 className="text-lg font-semibold text-white">{t.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{t.body}</p>
          </article>
        ))}
      </div>
      <About />
    </>
  );
}
