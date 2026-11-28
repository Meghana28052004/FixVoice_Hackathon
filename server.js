const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initial worker database spanning small daily chores & heavy multi-day trades
function createInitialWorkers() {
  return [
    {
      id: 'w1',
      name: 'Suresh',
      trade: 'Plumber',
      category: 'plumbing',
      languages: ['Kannada', 'Hindi', 'English'],
      ratePerDay: 300,
      etaMins: 20,
      rating: 4.9,
      status: 'AVAILABLE',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      totalEarned: 14500,
      lastSoundboxMessage: ''
    },
    {
      id: 'w2',
      name: 'Ramesh',
      trade: 'Plumber',
      category: 'plumbing',
      languages: ['Kannada', 'Tamil', 'English'],
      ratePerDay: 350,
      etaMins: 30,
      rating: 4.7,
      status: 'AVAILABLE',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      totalEarned: 11200,
      lastSoundboxMessage: ''
    },
    {
      id: 'w3',
      name: 'Anand',
      trade: 'Electrician',
      category: 'electrical',
      languages: ['Kannada', 'Hindi', 'English'],
      ratePerDay: 400,
      etaMins: 25,
      rating: 4.8,
      status: 'AVAILABLE',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      totalEarned: 18900,
      lastSoundboxMessage: ''
    },
    {
      id: 'w4',
      name: 'Manjunath',
      trade: 'House Painter',
      category: 'painting',
      languages: ['Kannada', 'Telugu', 'Hindi'],
      ratePerDay: 650,
      etaMins: 45,
      rating: 4.9,
      status: 'AVAILABLE',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      totalEarned: 26400,
      lastSoundboxMessage: ''
    },
    {
      id: 'w5',
      name: 'Lakshmi',
      trade: 'Home Chore Helper (Washing, Ironing & Cleaning)',
      category: 'chore',
      languages: ['Kannada', 'Tamil', 'Hindi'],
      ratePerDay: 250,
      etaMins: 15,
      rating: 4.95,
      status: 'AVAILABLE',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      totalEarned: 9800,
      lastSoundboxMessage: ''
    },
    {
      id: 'w6',
      name: 'Basavaraj',
      trade: 'Gardener & Farm Helper',
      category: 'farm_garden',
      languages: ['Kannada', 'Hindi'],
      ratePerDay: 500,
      etaMins: 35,
      rating: 4.85,
      status: 'AVAILABLE',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      totalEarned: 16200,
      lastSoundboxMessage: ''
    }
  ];
}

let workers = createInitialWorkers();
let activityLog = [
  {
    time: new Date().toLocaleTimeString(),
    actor: 'SYSTEM',
    message: 'FixVoice Atomic Dispatch & Escrow Engine initialized.'
  }
];

function logEvent(actor, message) {
  activityLog.unshift({
    time: new Date().toLocaleTimeString(),
    actor,
    message
  });
  if (activityLog.length > 30) activityLog.pop();
}

// Multilingual + Hinglish/Kanglish Intent Parser
function parseVoiceCommand(rawText) {
  const text = (rawText || '').toLowerCase().trim();
  if (!text) {
    return { action: 'CLARIFY', confidence: 0.2, reply: 'I could not hear anything clearly. Please speak your task again.' };
  }

  // Extract number of days if mentioned
  const wordToNum = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, ek: 1, do: 2, teen: 3, eradu: 2, mooru: 3 };
  let days = 1;
  const digitMatch = text.match(/(\d+)\s*(day|days|din|dina)/);
  if (digitMatch) {
    days = parseInt(digitMatch[1], 10);
  } else {
    for (const [word, num] of Object.entries(wordToNum)) {
      if (new RegExp('\\b' + word + '\\b').test(text)) {
        days = num;
        break;
      }
    }
  }

  // Check for completion / escrow release
  if (/(work done|completed|release payment|finish|paisa release|kelasa mugitu|pay worker)/.test(text)) {
    const matchedWorker = workers.find(w => text.includes(w.name.toLowerCase()) && w.status !== 'AVAILABLE')
      || workers.find(w => w.status !== 'AVAILABLE');
    return {
      action: 'COMPLETE',
      workerId: matchedWorker ? matchedWorker.id : null,
      workerName: matchedWorker ? matchedWorker.name : null,
      confidence: 0.96
    };
  }

  // Check for day extension
  if (/(extend|extension|more day|more days|extra day|pending|increase day|munduvare)/.test(text)) {
    const extDays = days > 1 ? days : (text.includes('two') || text.includes('2') ? 2 : 1);
    const matchedWorker = workers.find(w => text.includes(w.name.toLowerCase()) && w.status !== 'AVAILABLE')
      || workers.find(w => w.status !== 'AVAILABLE');
    return {
      action: 'EXTEND',
      workerId: matchedWorker ? matchedWorker.id : null,
      workerName: matchedWorker ? matchedWorker.name : null,
      extraDays: extDays,
      confidence: 0.94
    };
  }

  // Check for explicit worker booking ("Book Suresh", "Lock Lakshmi")
  if (/(book|lock|assign|confirm|hire|call)/.test(text)) {
    const matchedWorker = workers.find(w => text.includes(w.name.toLowerCase()));
    if (matchedWorker) {
      return {
        action: 'BOOK',
        workerId: matchedWorker.id,
        workerName: matchedWorker.name,
        days,
        taskSummary: rawText,
        confidence: 0.97
      };
    }
  }

  // Trade & Task Discovery (Supports English, Hinglish, Kanglish)
  const tradeRules = [
    {
      category: 'plumbing',
      label: 'Plumber',
      keywords: ['plumber', 'plumbing', 'tap', 'leak', 'leaking', 'pipe', 'nal', 'neeru', 'odedu', 'sink', 'bathroom', 'drain']
    },
    {
      category: 'electrical',
      label: 'Electrician',
      keywords: ['electrician', 'electrical', 'light', 'fan', 'wire', 'wiring', 'short circuit', 'switch', 'power', 'current', 'bijli']
    },
    {
      category: 'painting',
      label: 'House Painter',
      keywords: ['paint', 'painter', 'painting', 'wall', 'renovation', 'whitewash', 'color', 'banna']
    },
    {
      category: 'chore',
      label: 'Home Chore Helper',
      keywords: ['wash', 'washing', 'iron', 'ironing', 'clean', 'cleaning', 'chore', 'clothes', 'kapde', 'batte', 'maid', 'housekeeping']
    },
    {
      category: 'farm_garden',
      label: 'Gardener & Farm Helper',
      keywords: ['pot', 'pots', 'garden', 'gardening', 'plant', 'farm', 'farming', 'harvest', 'harvesting', 'field', 'crop', 'thota', 'hola']
    }
  ];

  for (const rule of tradeRules) {
    if (rule.keywords.some(kw => text.includes(kw))) {
      return {
        action: 'SEARCH',
        category: rule.category,
        tradeLabel: rule.label,
        days,
        taskScale: days > 1 ? 'multi_day' : 'small_chore_or_visit',
        taskSummary: rawText,
        confidence: 0.92
      };
    }
  }

  return {
    action: 'CLARIFY',
    confidence: 0.48,
    reply: 'I heard your voice, but background noise made the trade unclear. Did you need a Plumber, Electrician, Painter, Home Chore Helper, or Farm/Garden Worker?'
  };
}

// API Routes
app.get('/api/status', (req, res) => {
  res.json({
    app: 'FixVoice',
    mode: process.env.OPENAI_API_KEY || process.env.SARVAM_API_KEY
      ? 'Cloud + Local Hybrid Voice Mode'
      : 'Local Zero-Key Voice Mode (Optional Cloud API key not set)',
    workers,
    activityLog
  });
});

app.post('/api/voice-command', (req, res) => {
  const { transcript } = req.body;
  const intent = parseVoiceCommand(transcript);
  logEvent('CUSTOMER_VOICE', `"${transcript}" -> Intent: ${intent.action}`);

  if (intent.action === 'CLARIFY') {
    return res.json({ status: 'CLARIFY', intent, reply: intent.reply, workers, activityLog });
  }

  if (intent.action === 'SEARCH') {
    const availableMatches = workers.filter(w => w.category === intent.category && w.status === 'AVAILABLE');
    const lockedMatches = workers.filter(w => w.category === intent.category && w.status !== 'AVAILABLE');

    if (availableMatches.length === 0) {
      const busyNames = lockedMatches.map(w => w.name).join(', ');
      const reply = busyNames
        ? `All ${intent.tradeLabel}s (${busyNames}) are currently locked on active jobs and unavailable. Please check back once unlocked.`
        : `No ${intent.tradeLabel} is currently available nearby.`;
      return res.json({ status: 'NONE_AVAILABLE', intent, matches: [], reply, workers, activityLog });
    }

    const top = availableMatches[0];
    const totalEstimate = top.ratePerDay * intent.days;
    const durationText = intent.days > 1 ? `for ${intent.days} days (₹${totalEstimate} total escrow)` : `at ₹${top.ratePerDay} visit fee, arriving in ${top.etaMins} minutes`;
    const reply = `Found ${availableMatches.length} available ${intent.tradeLabel}(s): ${top.name} ${durationText}. Say "Book ${top.name}" to lock exclusively.`;

    return res.json({
      status: 'MATCHES_FOUND',
      intent,
      matches: availableMatches,
      reply,
      workers,
      activityLog
    });
  }

  if (intent.action === 'BOOK') {
    return handleBook(intent.workerId, intent.days || 1, intent.taskSummary || 'Voice Dispatched Job', res);
  }

  if (intent.action === 'EXTEND') {
    if (!intent.workerId) {
      return res.json({ status: 'ERROR', reply: 'There is no active locked worker to extend right now.', workers, activityLog });
    }
    return handleExtend(intent.workerId, intent.extraDays || 2, res);
  }

  if (intent.action === 'COMPLETE') {
    if (!intent.workerId) {
      return res.json({ status: 'ERROR', reply: 'No active locked job found to complete.', workers, activityLog });
    }
    return handleComplete(intent.workerId, res);
  }

  res.json({ status: 'UNKNOWN', reply: 'Please try saying your request again.', workers, activityLog });
});

function handleBook(workerId, days, taskSummary, res) {
  const worker = workers.find(w => w.id === workerId);
  if (!worker) {
    return res.status(404).json({ status: 'ERROR', reply: 'Worker not found.', workers, activityLog });
  }
  if (worker.status !== 'AVAILABLE') {
    const reply = `Sorry, ${worker.name} is already LOCKED on an active job and unavailable to other users.`;
    logEvent('LOCK_GUARD', `Blocked double-booking attempt on ${worker.name}`);
    return res.json({ status: 'ALREADY_LOCKED', reply, workers, activityLog });
  }

  const numDays = Math.max(1, parseInt(days, 10) || 1);
  const escrow = worker.ratePerDay * numDays;

  worker.status = 'LOCKED / ON-JOB';
  worker.currentJob = taskSummary;
  worker.daysBooked = numDays;
  worker.escrowAmount = escrow;
  worker.lastSoundboxMessage = `New locked job assigned (${numDays} day${numDays > 1 ? 's' : ''}). ₹${escrow} secured in escrow.`;

  const reply = `${worker.name} is now exclusively locked for ${numDays} day${numDays > 1 ? 's' : ''} and hidden from other users. ₹${escrow} is held safely in escrow.`;
  logEvent('ATOMIC_LOCK', `${worker.name} locked for ${numDays}d | Escrow ₹${escrow}`);

  return res.json({ status: 'BOOKED', worker, reply, workers, activityLog });
}

function handleExtend(workerId, extraDays, res) {
  const worker = workers.find(w => w.id === workerId);
  if (!worker || worker.status === 'AVAILABLE') {
    return res.json({ status: 'ERROR', reply: 'Worker is not currently locked on a job.', workers, activityLog });
  }

  const addDays = Math.max(1, parseInt(extraDays, 10) || 1);
  const addedEscrow = worker.ratePerDay * addDays;
  worker.daysBooked += addDays;
  worker.escrowAmount += addedEscrow;
  worker.status = 'EXTENDED LOCK';
  worker.lastSoundboxMessage = `Lock extended by ${addDays} more day${addDays > 1 ? 's' : ''}. Total escrow now ₹${worker.escrowAmount}.`;

  const reply = `Extended ${worker.name}'s active lock by ${addDays} day${addDays > 1 ? 's' : ''}. Total duration is now ${worker.daysBooked} days with ₹${worker.escrowAmount} in escrow.`;
  logEvent('DAY_EXTENSION', `Extended ${worker.name} by +${addDays}d (Total ${worker.daysBooked}d)`);

  return res.json({ status: 'EXTENDED', worker, reply, workers, activityLog });
}

function handleComplete(workerId, res) {
  const worker = workers.find(w => w.id === workerId);
  if (!worker || worker.status === 'AVAILABLE') {
    return res.json({ status: 'ERROR', reply: 'No active locked job to complete.', workers, activityLog });
  }

  const payout = worker.escrowAmount;
  worker.totalEarned += payout;
  worker.status = 'AVAILABLE';
  worker.currentJob = null;
  worker.daysBooked = 0;
  worker.escrowAmount = 0;
  worker.lastSoundboxMessage = `Soundbox Alert: ₹${payout} received via FixVoice Escrow! You are now UNLOCKED and available.`;

  const reply = `Work completed! ₹${payout} has been released from escrow to ${worker.name}. ${worker.name} is now unlocked and available for new jobs.`;
  logEvent('ESCROW_RELEASED', `Paid ₹${payout} to ${worker.name} -> Status reset to AVAILABLE`);

  return res.json({ status: 'COMPLETED', payout, worker, reply, workers, activityLog });
}

app.post('/api/book', (req, res) => handleBook(req.body.workerId, req.body.days, req.body.taskSummary || 'Direct Lock', res));
app.post('/api/extend', (req, res) => handleExtend(req.body.workerId, req.body.extraDays, res));
app.post('/api/complete', (req, res) => handleComplete(req.body.workerId, res));

app.post('/api/reset', (req, res) => {
  workers = createInitialWorkers();
  activityLog = [{
    time: new Date().toLocaleTimeString(),
    actor: 'SYSTEM',
    message: 'Demo state reset: All workers are AVAILABLE.'
  }];
  res.json({ status: 'RESET', reply: 'Demo reset. All workers are unlocked and available.', workers, activityLog });
});

app.listen(PORT, () => {
  console.log(`FixVoice server running on http://localhost:${PORT}`);
});
