import { Info, Shield } from 'lucide-react';

export default function About() {
  return (
    <section className="mt-14">
      <div className="mb-6 border-t border-white/10 pt-10">
        <h2 className="flex items-center gap-2 text-xl font-bold text-white"><Info size={20} className="text-neon" /> About PasswordLab</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          An educational project for understanding password guessing attacks and how to defend against them.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass space-y-4 p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white"><Shield size={18} className="text-neon" /> Safety design</h2>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>• Passwords are analysed in the browser only. No network requests carry them.</li>
            <li>• Nothing is stored, logged, or persisted between sessions.</li>
            <li>• The brute-force and dictionary demos use only locally generated, fictional passwords.</li>
            <li>• There is no feature that targets real accounts, login pages, servers, or hashes.</li>
          </ul>
        </section>
        <section className="glass space-y-4 p-6">
          <h2 className="text-lg font-semibold text-white">Tech stack</h2>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>• React 18 + TypeScript, built with Vite</li>
            <li>• Tailwind CSS for styling</li>
            <li>• Recharts for visualisations; Lucide React for icons</li>
            <li>• React Router for navigation</li>
            <li>• No backend or database: none is needed for these features</li>
          </ul>
        </section>
        <section className="glass space-y-4 p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-white">Using Kali Linux in an authorised lab</h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Kali Linux ships with tools such as <span className="font-mono text-slate-300">hashcat</span> and{' '}
            <span className="font-mono text-slate-300">john</span> for studying password hashing. Use them only on hashes you
            generate yourself inside an isolated virtual machine, for example a hash of a test password you created. Compare
            how fast different hash algorithms and salts are cracked, and use the results to justify stronger settings. Never
            point these tools at systems or accounts you do not own or have written permission to test. This website does not
            require Kali and does not launch any tool.
          </p>
        </section>
      </div>
    </section>
  );
}
