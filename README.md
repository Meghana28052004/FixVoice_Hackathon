# FixVoice — Voice-Powered All-Work Dispatch Assistant

FixVoice is a 100% voice-first dispatch platform connecting busy households, elderly residents, shopkeepers, and farmers with local hands-on workers across small daily chores (washing, ironing, cleaning, pot arranging) and large multi-day projects (plumbing, electrical repairs, painting, carpentry, farm harvesting).

## Key Features
- **Multilingual & Code-Mixed Voice Intent Engine:** Understands English, Hindi, Kannada, and code-mixed phrases (Hinglish/Kanglish like *"nal leak"*, *"tap odedu hogide"*, *"ironing help"*, *"three-day painting"*).
- **Exclusive Active-Job Locking (`AVAILABLE` -> `LOCKED / ON-JOB`):** Once booked by voice, a worker is atomically locked and invisible to other customers until completion.
- **Voice-Activated Day Extensions (`EXTENDED LOCK`):** If multi-day work is pending past schedule, either party can say *"Extend lock by two days"* to keep the worker reserved.
- **Voice-Released Escrow & Soundbox Alerts:** Saying *"Work done, release payment"* releases escrow funds immediately, plays an audio payout confirmation for the worker, and unlocks them for the next job.
- **Zero-Key Docker Execution:** Boots immediately on port `3000` with zero secret keys required.

## Quick Start (One Command)
```bash
docker-compose up --build
```
Then open `http://localhost:3000` in Chrome or Edge.
