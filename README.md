# FixVoice — 100% Hands-Free Voice-Operated Dispatch Assistant

FixVoice — 100% Voice-First All-Work Dispatch AssistantFixVoice is a hands-free, voice-operated dispatch platform connecting busy households, elderly citizens, shopkeepers, and farmers across India with verified local workers for both small daily chores (washing, ironing, cleaning, pot arranging) and large multi-day projects (plumbing, electrical repairs, house painting, carpentry, masonry, and farm harvesting).Users and workers can complete the entire workflow—searching by task, selecting from available workers, locking a worker exclusively for one or more days, extending active workdays when delays occur, navigating to checkout, and releasing escrow payouts—entirely through natural voice commands.Key Features100% Hands-Free Voice Workflow: Continuous turn-based voice recognition (SpeechRecognition) and spoken responses (speechSynthesis) with zero-click navigation between booking and payment screens.Small Chores to Multi-Day Projects: Supports quick hourly/daily home tasks (e.g., ironing, cleaning, tap repairs) as well as multi-day renovations and agricultural work.Exclusive Active-Job Worker Locking: Once booked (AVAILABLE $\rightarrow$ LOCKED / ON-JOB), a worker is hidden from other searches and prevented from double-booking until completion.Voice-Triggered Day Extensions: If multi-day work runs past schedule, either party can extend the active lock by voice (e.g., "Extend lock by two days"), updating the schedule and escrow hold automatically.Auto-Voice Payment Checkout & Soundbox Payouts: Saying "Make payment" opens the payment checkout screen automatically; confirming payment releases escrow funds, triggers a worker payout soundbox message, and returns the worker to AVAILABLE.Multilingual & Code-Mixed Intent Parsing: Understands English alongside common Hindi/Hinglish and Kannada/Kanglish terms (e.g., nal leak, tap odedu hogide, bijli, kapde) with clarifying prompts when audio is noisy or ambiguous.Zero-Key Local Execution: Boots and runs out of the box on port 3000 with no .env file or paid API keys required.

Project Structure.
├── docker-compose.yml     # Single-command Docker startup exposing port 3000
├── Dockerfile             # Node.js 20 Alpine container configuration
├── .env.example           # Optional environment variable placeholders
├── package.json           # Project metadata and Express dependency
├── server.js              # Express server, voice intent parser, state lock & escrow engine
└── public/
    ├── index.html         # Split-screen Customer Voice Console & Worker Live Board
    ├── styles.css         # Responsive UI styling and state badges
    └── app.js             # Browser SpeechRecognition, TTS loop, and live UI updates
Quick Start

Option 1: Run with Docker (Recommended for Evaluation)No .env file or secret API keys are needed. From the repository root:docker-compose up --build
Open Google Chrome or Microsoft Edge and visit:http://localhost:3000

Option 2: Run Locally with Node.jsRequires Node.js 18+:npm install
npm start
Then open http://localhost:3000 in Google Chrome or Microsoft Edge and allow microphone access when prompted.Environment Variables (Optional)FixVoice starts and operates completely in local zero-key mode without a .env file. If you wish to configure optional external speech or LLM providers, copy .env.example to .env:cp .env.example .env
VariableRequiredDefaultDescriptionPORTNo3000HTTP port exposed by the Express serverSARVAM_API_KEYNo(unset)Optional key for cloud Indian-language STT/TTSOPENAI_API_KEYNo(unset)Optional key for cloud LLM intent parsingSample Voice Commands to TryRequest a Worker: "I need a plumber who can fix my kitchen tap" or "Need help with washing and ironing for two days"Book & Lock a Worker: "Book Suresh", "Book Ramesh", or "Book Lakshmi"Extend an Active Job: "Extend lock by two days"Navigate to Payment by Voice: "Make payment"Complete Payment & Unlock Worker: "Pay via UPI" or "Release escrow"Note for Silent / No-Mic Testing: Expand the "Silent Environment Backup (Optional Chips / Text)" panel on the left side of the UI to trigger any voice turn via text or one-tap preset chips.Tech StackBackend: Node.js, ExpressFrontend: Vanilla HTML5, CSS3, JavaScript (ES6+), Web Speech API (SpeechRecognition & speechSynthesis)Containerization: Docker & Docker Compose
