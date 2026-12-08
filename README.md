# PasswordLab – Password Security & Brute-Force Simulator

An educational, fully client-side website. Analysis and simulations run in the browser; no backend or database is required.

## Folder structure

```
passwordlab/
├── index.html
├── package.json / tsconfig.json / vite.config.ts
├── tailwind.config.js / postcss.config.js
└── src/
    ├── main.tsx            # entry, router provider
    ├── App.tsx             # route table
    ├── index.css           # Tailwind + glass/button/input utilities
    ├── components/
    │   ├── Layout.tsx      # sidebar navigation + shell
    │   └── PageHeader.tsx
    ├── lib/                # pure logic, no UI (easy to unit test)
    │   ├── passwordAnalysis.ts  # entropy, strength, suggestions, time estimates
    │   ├── simulation.ts        # keyspace enumeration on fictional demo passwords
    │   └── dictionary.ts        # wordlist, mutations, fictional demo accounts
    └── pages/
        ├── Home.tsx        # dashboard
        ├── Analyzer.tsx
        ├── BruteForce.tsx
        ├── Dictionary.tsx
        ├── Guide.tsx
        └── About.tsx
```

## Windows 11 setup

1. Install Node.js LTS from https://nodejs.org (includes npm).
2. Open PowerShell in the `passwordlab` folder:
   ```powershell
   npm install
   npm run dev
   ```
3. Open http://127.0.0.1:5173 in your browser.
4. Production build: `npm run build`, then `npm run preview`.

## Kali Linux setup

```bash
sudo apt update && sudo apt install -y nodejs npm   # or install Node LTS via nvm
cd passwordlab
npm install
npm run dev -- --host 127.0.0.1
```

Browse to http://127.0.0.1:5173 from Kali's Firefox.

### Using Kali for learning (authorised lab only)

- Run hashing experiments only on hashes you generate yourself, inside an isolated VM.
- Compare the speed of MD5, SHA-256, bcrypt, and Argon2 using `hashcat` benchmark mode (`hashcat -b`).
- Never target systems, accounts, or networks you do not own or lack written permission to test.
- The website does not invoke Kali tools and does not connect to any external target.

## Security properties

- Passwords never leave the browser and are never stored or logged.
- The simulator only enumerates locally generated, fictional passwords.
- No real credential cracking, login-page interaction, or third-party hash handling.

## Notes

- Entropy figures are theoretical estimates for random passwords. Human-chosen passwords are usually weaker than they appear; common words cap the estimate.
- Guess rates in the UI are assumptions you can compare, not measurements.
