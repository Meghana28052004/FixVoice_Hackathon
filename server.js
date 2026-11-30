const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function formatArrivalTime(etaMins) {
  const arrival = new Date(Date.now() + etaMins * 60000);
  return arrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createInitialWorkers() {
  return [
    {
      id: 'w1',
      name: 'Suresh',
      aliases: ['suresh', 'suressh', 'surish', 'sooresh', 'sures', 'sureshji', 'sure'],
      trade: 'Plumber',
      category: 'plumbing',
      phone: '+91 98451 22104',
      upiId: 'suresh.plumber@upi',
      languages: ['Kannada', 'Hindi', 'English'],
      ratePerDay: 300,
      etaMins: 20,
      rating: 4.9,
      status: 'AVAILABLE',
      paymentStatus: 'UNPAID',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      arrivalTimeText: null,
      totalEarned: 14500,
      lastSoundboxMessage: ''
    },
    {
      id: 'w2',
      name: 'Ramesh',
      aliases: ['ramesh', 'rames', 'ramish', 'ramesha', 'rumesh', 'ram'],
      trade: 'Plumber',
      category: 'plumbing',
      phone: '+91 98452 33918',
      upiId: 'ramesh.fix@upi',
      languages: ['Kannada', 'Tamil', 'English'],
      ratePerDay: 350,
      etaMins: 30,
      rating: 4.7,
      status: 'AVAILABLE',
      paymentStatus: 'UNPAID',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      arrivalTimeText: null,
      totalEarned: 11200,
      lastSoundboxMessage: ''
    },
    {
      id: 'w3',
      name: 'Anand',
      aliases: ['anand', 'aanand', 'ananth'],
      trade: 'Electrician',
      category: 'electrical',
      phone: '+91 98801 44729',
      upiId: 'anand.elec@upi',
      languages: ['Kannada', 'Hindi', 'English'],
      ratePerDay: 400,
      etaMins: 25,
      rating: 4.8,
      status: 'AVAILABLE',
      paymentStatus: 'UNPAID',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      arrivalTimeText: null,
      totalEarned: 18900,
      lastSoundboxMessage: ''
    },
    {
      id: 'w4',
      name: 'Manjunath',
      aliases: ['manjunath', 'manju', 'manjunatha'],
      trade: 'House Painter',
      category: 'painting',
      phone: '+91 97412 55830',
      upiId: 'manju.paint@upi',
      languages: ['Kannada', 'Telugu', 'Hindi'],
      ratePerDay: 650,
      etaMins: 45,
      rating: 4.9,
      status: 'AVAILABLE',
      paymentStatus: 'UNPAID',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      arrivalTimeText: null,
      totalEarned: 26400,
      lastSoundboxMessage: ''
    },
    {
      id: 'w5',
      name: 'Lakshmi',
      aliases: ['lakshmi', 'laxmi', 'lakshimi', 'luxmi', 'lukshmi', 'lakshmee'],
      trade: 'Home Chore Helper (Washing, Ironing & Cleaning)',
      category: 'chore',
      phone: '+91 99014 66281',
      upiId: 'lakshmi.homecare@upi',
      languages: ['Kannada', 'Tamil', 'Hindi'],
      ratePerDay: 250,
      etaMins: 15,
      rating: 4.95,
      status: 'AVAILABLE',
      paymentStatus: 'UNPAID',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      arrivalTimeText: null,
      totalEarned: 9800,
      lastSoundboxMessage: ''
    },
    {
      id: 'w6',
      name: 'Basavaraj',
      aliases: ['basavaraj', 'basava', 'basavaraju'],
      trade: 'Gardener & Farm Helper',
      category: 'farm_garden',
      phone: '+91 96118 77405',
      upiId: 'basava.agri@upi',
      languages: ['Kannada', 'Hindi'],
      ratePerDay: 500,
      etaMins: 35,
      rating: 4.85,
      status: 'AVAILABLE',
      paymentStatus: 'UNPAID',
      currentJob: null,
      daysBooked: 0,
      escrowAmount: 0,
      arrivalTimeText: null,
      totalEarned: 16200,
      lastSoundboxMessage: ''
    }
  ];
}

let workers = createInitialWorkers();
let sessionContext = {
  lastSearchedCategory: null,
  lastSearchedTradeLabel: null,
  lastOfferedWorkerIds: [],
  lastRequestedDays: 1,
  lastTaskSummary: null,
  lastLockedWorkerId: null,
  awaitingWorkerChoice: false,
  activePage: 'HOME'
};

let activityLog = [
  {
    time: new Date().toLocaleTimeString(),
    actor: 'SYSTEM',
    message: 'FixVoice 100% Voice-Operated Dispatch & Auto-Payment Navigation Engine ready.'
  }
];

function logEvent(actor, message) {
  activityLog.unshift({
    time: new Date().toLocaleTimeString(),
    actor,
    message
  });
  if (activityLog.length > 35) activityLog.pop();
}

function findWorkerByNameOrAlias(text, filterFn = null) {
  const pool = filterFn ? workers.filter(filterFn) : workers;
  return pool.find(w => {
    const names = [w.name.toLowerCase(), ...(w.aliases || [])];
    return names.some(alias => new RegExp('\\b' + alias + '\\b').test(text) || text.includes(alias));
  });
}

function extractDays(text) {
  const wordToNum = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
    ek: 1, do: 2, teen: 3, char: 4, paanch: 5,
    eradu: 2, mooru: 3, naalku: 4, aidu: 5
  };
  const digitMatch = text.match(/(\d+)\s*(day|days|din|dina)/);
  if (digitMatch) return Math.max(1, parseInt(digitMatch[1], 10));

  for (const [word, num] of Object.entries(wordToNum)) {
    if (new RegExp('\\b' + word + '\\b').test(text)) {
      return num;
    }
  }
  return null;
}

function parseVoiceCommand(rawText) {
  const text = (rawText || '').toLowerCase().replace(/[.,!?]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) {
    return {
      action: 'CLARIFY',
      heard: rawText || '',
      reply: 'I did not hear any words clearly. Please speak your request again.'
    };
  }

  const parsedDays = extractDays(text);

  if (/(go back|back to home|home page|cancel payment|go home)/.test(text)) {
    return { action: 'GO_HOME', heard: rawText };
  }

  if (/(reset demo|reset all|start over|clear all)/.test(text)) {
    return { action: 'RESET_VOICE', heard: rawText };
  }

  if (sessionContext.activePage === 'PAYMENT' && sessionContext.lastLockedWorkerId) {
    if (/(upi|gpay|google pay|phonepe|paytm|escrow|release|confirm|yes|pay now|complete|card|netbanking|net banking|done|haan|sari|ok)/.test(text)) {
      let method = 'UPI Instant';
      if (text.includes('escrow')) method = 'Voice Escrow';
      else if (text.includes('card') || text.includes('bank')) method = 'Card / NetBanking';
      else if (text.includes('phonepe')) method = 'PhonePe UPI';
      else if (text.includes('gpay') || text.includes('google')) method = 'Google Pay UPI';
      return {
        action: 'COMPLETE_CONFIRM',
        workerId: sessionContext.lastLockedWorkerId,
        paymentMethod: method,
        heard: rawText
      };
    }
  }

  if (/(make payment|go to payment|open payment|payment page|pay now|pay worker|work done|completed|release payment|payment|kelasa mugitu|paisa)/.test(text)
    && !/(book|lock|need|want|painter|plumber|electrician|wash|iron|farm|garden)/.test(text)) {
    const activeWorker = findWorkerByNameOrAlias(text, w => w.status !== 'AVAILABLE')
      || workers.find(w => w.id === sessionContext.lastLockedWorkerId && w.status !== 'AVAILABLE')
      || workers.find(w => w.status !== 'AVAILABLE');
    return {
      action: 'OPEN_PAYMENT_PAGE',
      workerId: activeWorker ? activeWorker.id : null,
      heard: rawText
    };
  }

  if (/(extend|extension|more day|more days|extra day|pending|increase day|munduvare)/.test(text)) {
    const extraDays = parsedDays || 2;
    const activeWorker = findWorkerByNameOrAlias(text, w => w.status !== 'AVAILABLE')
      || workers.find(w => w.id === sessionContext.lastLockedWorkerId && w.status !== 'AVAILABLE')
      || workers.find(w => w.status !== 'AVAILABLE');
    return {
      action: 'EXTEND',
      workerId: activeWorker ? activeWorker.id : null,
      extraDays,
      heard: rawText
    };
  }

  const namedWorker = findWorkerByNameOrAlias(text);
  if (namedWorker) {
    const daysToBook = parsedDays || sessionContext.lastRequestedDays || 1;
    const jobDesc = sessionContext.lastTaskSummary || rawText;
    return {
      action: 'BOOK',
      workerId: namedWorker.id,
      days: daysToBook,
      taskSummary: jobDesc,
      heard: rawText
    };
  }

  if (sessionContext.lastOfferedWorkerIds.length > 0 && /(first|option 1|option one|number 1|number one|second|option 2|option two|number 2|number two)/.test(text)) {
    const idx = /(second|2|two)/.test(text) ? 1 : 0;
    const chosenId = sessionContext.lastOfferedWorkerIds[idx] || sessionContext.lastOfferedWorkerIds[0];
    const daysToBook = parsedDays || sessionContext.lastRequestedDays || 1;
    return {
      action: 'BOOK',
      workerId: chosenId,
      days: daysToBook,
      taskSummary: sessionContext.lastTaskSummary || rawText,
      heard: rawText
    };
  }

  if (/^(book|book him|book her|lock|confirm|select|choose)$/.test(text)) {
    sessionContext.awaitingWorkerChoice = true;
    const offeredWorkers = workers.filter(w => sessionContext.lastOfferedWorkerIds.includes(w.id) && w.status === 'AVAILABLE');
    if (offeredWorkers.length > 0) {
      const names = offeredWorkers.map(w => w.name).join(' or ');
      return {
        action: 'PROMPT_WORKER_NAME',
        heard: rawText,
        reply: `I heard "${rawText}". Please say ${names} to book.`
      };
    }
    return {
      action: 'PROMPT_WORKER_NAME',
      heard: rawText,
      reply: 'I heard "book". Please say Suresh, Ramesh, or Lakshmi to book.'
    };
  }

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
      keywords: ['wash', 'washing', 'iron', 'ironing', 'clean', 'cleaning', 'chore', 'clothes', 'kapde', 'batte', 'maid', 'housekeeping', 'home work', 'house work']
    },
    {
      category: 'farm_garden',
      label: 'Gardener & Farm Helper',
      keywords: ['pot', 'pots', 'garden', 'gardening', 'plant', 'farm', 'farming', 'harvest', 'harvesting', 'field', 'crop', 'thota', 'hola']
    }
  ];

  for (const rule of tradeRules) {
    if (rule.keywords.some(kw => text.includes(kw))) {
      const days = parsedDays || 1;
      return {
        action: 'SEARCH',
        category: rule.category,
        tradeLabel: rule.label,
        days,
        taskSummary: rawText,
        heard: rawText
      };
    }
  }

  return {
    action: 'CLARIFY',
    heard: rawText,
    reply: `I heard you say: "${rawText}". Please say "Book Suresh", "Book Ramesh", "Book Lakshmi", or tell me what work you need.`
  };
}

app.get('/api/status', (req, res) => {
  const activeWorker = workers.find(w => w.id === sessionContext.lastLockedWorkerId && w.status !== 'AVAILABLE')
    || workers.find(w => w.status !== 'AVAILABLE')
    || null;
  res.json({
    app: 'FixVoice',
    mode: process.env.OPENAI_API_KEY || process.env.SARVAM_API_KEY
      ? 'Cloud + Local Hybrid Voice Mode'
      : '100% Zero-Click Voice-Operated Mode',
    workers,
    activeWorker,
    sessionContext,
    activityLog
  });
});

app.post('/api/voice-command', (req, res) => {
  const { transcript } = req.body;
  const intent = parseVoiceCommand(transcript);
  logEvent('VOICE_TURN', `Heard "${transcript}" -> ${intent.action}`);

  if (intent.action === 'GO_HOME') {
    sessionContext.activePage = 'HOME';
    const activeWorker = workers.find(w => w.id === sessionContext.lastLockedWorkerId && w.status !== 'AVAILABLE') || null;
    const reply = 'Returning to the main FixVoice dispatch screen. How can I help you next?';
    return res.json({ status: 'NAVIGATE_HOME', reply, workers, activeWorker, sessionContext, activityLog });
  }

  if (intent.action === 'RESET_VOICE') {
    workers = createInitialWorkers();
    sessionContext = {
      lastSearchedCategory: null,
      lastSearchedTradeLabel: null,
      lastOfferedWorkerIds: [],
      lastRequestedDays: 1,
      lastTaskSummary: null,
      lastLockedWorkerId: null,
      awaitingWorkerChoice: false,
      activePage: 'HOME'
    };
    activityLog = [{
      time: new Date().toLocaleTimeString(),
      actor: 'SYSTEM',
      message: 'Voice Reset: All workers are AVAILABLE and returned to Home.'
    }];
    return res.json({
      status: 'RESET',
      reply: 'Everything has been reset. All workers are now available. Tell me what work you need.',
      workers,
      activeWorker: null,
      sessionContext,
      activityLog
    });
  }

  if (intent.action === 'PROMPT_WORKER_NAME' || intent.action === 'CLARIFY') {
    const activeWorker = workers.find(w => w.id === sessionContext.lastLockedWorkerId && w.status !== 'AVAILABLE') || null;
    return res.json({ status: intent.action, intent, reply: intent.reply, workers, activeWorker, sessionContext, activityLog });
  }

  if (intent.action === 'SEARCH') {
    sessionContext.activePage = 'HOME';
    sessionContext.awaitingWorkerChoice = true;
    sessionContext.lastSearchedCategory = intent.category;
    sessionContext.lastSearchedTradeLabel = intent.tradeLabel;
    sessionContext.lastRequestedDays = intent.days;
    sessionContext.lastTaskSummary = intent.taskSummary;

    const availableMatches = workers.filter(w => w.category === intent.category && w.status === 'AVAILABLE');
    const lockedMatches = workers.filter(w => w.category === intent.category && w.status !== 'AVAILABLE');
    sessionContext.lastOfferedWorkerIds = availableMatches.map(w => w.id);

    if (availableMatches.length === 0) {
      const busyNames = lockedMatches.map(w => w.name).join(' and ');
      const reply = `You said: "${intent.heard}". All ${intent.tradeLabel}s${busyNames ? ` (${busyNames})` : ''} are currently locked on active jobs and unavailable.`;
      return res.json({ status: 'NONE_AVAILABLE', intent, matches: [], reply, workers, sessionContext, activityLog });
    }

    const optionsList = availableMatches
      .map((w, idx) => `Option ${idx + 1}: ${w.name} at ${w.ratePerDay} rupees per day, total ${w.ratePerDay * intent.days} rupees for ${intent.days} ${intent.days > 1 ? 'days' : 'day'}, arriving in ${w.etaMins} minutes`)
      .join('. ');

    const namesPrompt = availableMatches.map(w => `"Book ${w.name}"`).join(' or ');
    const reply = `You said: "${intent.heard}". Here are your available ${intent.tradeLabel} options. ${optionsList}. Please say ${namesPrompt} to book.`;

    return res.json({
      status: 'MATCHES_FOUND',
      intent,
      matches: availableMatches,
      reply,
      workers,
      sessionContext,
      activityLog
    });
  }

  if (intent.action === 'BOOK') {
    sessionContext.awaitingWorkerChoice = false;
    return handleBook(intent.workerId, intent.days || 1, intent.taskSummary || 'Voice Job', intent.heard, res);
  }

  if (intent.action === 'EXTEND') {
    if (!intent.workerId) {
      return res.json({ status: 'ERROR', reply: 'There is no active locked worker right now to extend.', workers, sessionContext, activityLog });
    }
    return handleExtend(intent.workerId, intent.extraDays || 2, intent.heard, res);
  }

  if (intent.action === 'OPEN_PAYMENT_PAGE') {
    if (!intent.workerId) {
      return res.json({ status: 'ERROR', reply: 'There is no active booked job right now to pay for. Please book a worker first.', workers, sessionContext, activityLog });
    }
    const worker = workers.find(w => w.id === intent.workerId);
    sessionContext.lastLockedWorkerId = worker.id;
    sessionContext.activePage = 'PAYMENT';
    logEvent('AUTO_NAVIGATION', `Voice opened Payment Page for ${worker.name} (₹${worker.escrowAmount})`);

    const reply = `You said: "${intent.heard}". Opening the FixVoice payment page for ${worker.name} automatically. Total amount payable is ${worker.escrowAmount} rupees for ${worker.daysBooked} ${worker.daysBooked > 1 ? 'days' : 'day'}. Say "Pay via UPI" or "Release escrow" to complete the payment hands-free.`;
    return res.json({ status: 'OPEN_PAYMENT_PAGE', worker, activeWorker: worker, reply, workers, sessionContext, activityLog });
  }

  if (intent.action === 'COMPLETE_CONFIRM') {
    return handleComplete(intent.workerId, intent.heard, intent.paymentMethod || 'UPI Instant', res);
  }

  res.json({ status: 'UNKNOWN', reply: 'Please speak your request again.', workers, sessionContext, activityLog });
});

function handleBook(workerId, days, taskSummary, heardText, res) {
  const worker = workers.find(w => w.id === workerId);
  if (!worker) {
    return res.status(404).json({ status: 'ERROR', reply: 'Worker not found.', workers, sessionContext, activityLog });
  }
  if (worker.status !== 'AVAILABLE') {
    const reply = `Sorry, ${worker.name} is already locked on an active job and unavailable to others.`;
    logEvent('LOCK_GUARD', `Blocked booking for already locked ${worker.name}`);
    return res.json({ status: 'ALREADY_LOCKED', reply, workers, sessionContext, activityLog });
  }

  const numDays = Math.max(1, parseInt(days, 10) || 1);
  const totalAmount = worker.ratePerDay * numDays;
  const arrivalTime = formatArrivalTime(worker.etaMins);

  worker.status = 'LOCKED / ON-JOB';
  worker.paymentStatus = 'ESCROW HELD (READY TO PAY)';
  worker.currentJob = taskSummary;
  worker.daysBooked = numDays;
  worker.escrowAmount = totalAmount;
  worker.arrivalTimeText = `In ${worker.etaMins} mins (by ${arrivalTime})`;
  worker.lastSoundboxMessage = `Soundbox: ${worker.name} booked for ${numDays} ${numDays > 1 ? 'days' : 'day'}. Amount: ${totalAmount} rupees. Arriving by ${arrivalTime}.`;
  sessionContext.lastLockedWorkerId = worker.id;
  sessionContext.activePage = 'HOME';

  const spokenPhone = worker.phone.replace('+91 ', '');
  const prefix = heardText ? `You said: "${heardText}". ` : '';
  const reply = `${prefix}${worker.name} is booked for ${numDays} ${numDays > 1 ? 'days' : 'day'}, and the total amount is ${totalAmount} rupees. ${worker.name} will reach your home in ${worker.etaMins} minutes, around ${arrivalTime}, and contact number is ${spokenPhone}. ${worker.name} is now exclusively locked for you. Whenever you are ready to pay, just say "Make payment" and I will open the payment page automatically.`;

  logEvent('BOOKED_BY_VOICE', `${worker.name} booked for ${numDays}d | ₹${totalAmount} | ETA ${arrivalTime} | Phone ${worker.phone}`);

  return res.json({ status: 'BOOKED', worker, activeWorker: worker, reply, workers, sessionContext, activityLog });
}

function handleExtend(workerId, extraDays, heardText, res) {
  const worker = workers.find(w => w.id === workerId);
  if (!worker || worker.status === 'AVAILABLE') {
    return res.json({ status: 'ERROR', reply: 'Worker is not currently locked on a job.', workers, sessionContext, activityLog });
  }

  const addDays = Math.max(1, parseInt(extraDays, 10) || 1);
  const addedAmount = worker.ratePerDay * addDays;
  worker.daysBooked += addDays;
  worker.escrowAmount += addedAmount;
  worker.status = 'EXTENDED LOCK';
  worker.lastSoundboxMessage = `Soundbox: Lock extended by ${addDays} ${addDays > 1 ? 'days' : 'day'}. Total amount is now ${worker.escrowAmount} rupees.`;

  const prefix = heardText ? `You said: "${heardText}". ` : '';
  const reply = `${prefix}${worker.name}'s booking has been extended by ${addDays} ${addDays > 1 ? 'days' : 'day'}. Total duration is now ${worker.daysBooked} days and total amount is ${worker.escrowAmount} rupees. Say "Make payment" whenever you want to pay.`;
  logEvent('DAY_EXTENSION', `Extended ${worker.name} by +${addDays}d (Total ${worker.daysBooked}d, ₹${worker.escrowAmount})`);

  return res.json({ status: 'EXTENDED', worker, activeWorker: worker, reply, workers, sessionContext, activityLog });
}

function handleComplete(workerId, heardText, paymentMethod, res) {
  const worker = workers.find(w => w.id === workerId);
  if (!worker || worker.status === 'AVAILABLE') {
    return res.json({ status: 'ERROR', reply: 'No active booked job to make payment for.', workers, sessionContext, activityLog });
  }

  const payout = worker.escrowAmount;
  worker.totalEarned += payout;
  worker.status = 'AVAILABLE';
  worker.paymentStatus = 'PAID';
  worker.currentJob = null;
  worker.daysBooked = 0;
  worker.escrowAmount = 0;
  worker.arrivalTimeText = null;
  worker.lastSoundboxMessage = `Soundbox Alert: ${payout} rupees payment received via ${paymentMethod}! ${worker.name} is now unlocked and available.`;

  if (sessionContext.lastLockedWorkerId === worker.id) {
    sessionContext.lastLockedWorkerId = null;
  }
  sessionContext.activePage = 'HOME';

  const prefix = heardText ? `You said: "${heardText}". ` : '';
  const reply = `${prefix}Payment of ${payout} rupees via ${paymentMethod} is successful and released to ${worker.name}. ${worker.name} is now unlocked and available for new jobs. Returning you to the home screen.`;
  logEvent('PAYMENT_COMPLETED', `Paid ₹${payout} via ${paymentMethod} to ${worker.name} -> UNLOCKED`);

  return res.json({ status: 'COMPLETED', payout, paymentMethod, worker, activeWorker: null, reply, workers, sessionContext, activityLog });
}

app.post('/api/book', (req, res) => handleBook(req.body.workerId, req.body.days, req.body.taskSummary || 'Direct Voice Booking', '', res));
app.post('/api/extend', (req, res) => handleExtend(req.body.workerId, req.body.extraDays, '', res));
app.post('/api/complete', (req, res) => handleComplete(req.body.workerId, '', req.body.paymentMethod || 'UPI Instant', res));

app.post('/api/reset', (req, res) => {
  workers = createInitialWorkers();
  sessionContext = {
    lastSearchedCategory: null,
    lastSearchedTradeLabel: null,
    lastOfferedWorkerIds: [],
    lastRequestedDays: 1,
    lastTaskSummary: null,
    lastLockedWorkerId: null,
    awaitingWorkerChoice: false,
    activePage: 'HOME'
  };
  activityLog = [{
    time: new Date().toLocaleTimeString(),
    actor: 'SYSTEM',
    message: 'Demo state reset: All workers are AVAILABLE.'
  }];
  res.json({ status: 'RESET', reply: 'Demo reset. All workers are unlocked and available.', workers, activeWorker: null, sessionContext, activityLog });
});

app.listen(PORT, () => {
  console.log(`FixVoice server running on http://localhost:${PORT}`);
});
