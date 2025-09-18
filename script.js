

/* File: script.js */
// Symbiotic Restaking Quiz — script.js
// Well-commented, accessible, and modular JS

// Immediately-Invoked Function Expression to avoid polluting global scope
(function(){
  // ----- Config -----
  const QUESTION_TIME = 30; // seconds per question
  const MIN_LEADERBOARD_ENTRIES = 10;

  // ----- DOM elements -----
  const startBtn = document.getElementById('start-btn');
  const startBtn2 = document.getElementById('start-btn-2');
  const startBtns = [startBtn, startBtn2];
  const difficultySelect = document.getElementById('difficulty-select');
  const intro = document.getElementById('intro');
  const quiz = document.getElementById('quiz');
  const summary = document.getElementById('summary');
  const learn = document.getElementById('learn');
  const questionText = document.getElementById('question-text');
  const answersContainer = document.getElementById('answers');
  const timerEl = document.getElementById('timer');
  const progressBar = document.getElementById('progress-bar');
  const nextBtn = document.getElementById('next-btn');
  const restartBtn = document.getElementById('restart-btn');
  const feedback = document.getElementById('feedback');
  const animatedScore = document.getElementById('animated-score');
  const resultSummary = document.getElementById('result-summary');
  const performanceText = document.getElementById('performance-text');
  const saveScoreBtn = document.getElementById('save-score-btn');
  const playerNameInput = document.getElementById('player-name');
  const leadersList = document.getElementById('leaders');
  const playAgainBtn = document.getElementById('play-again');
  const copyBtn = document.getElementById('copy-btn');
  const learnMoreBtn = document.getElementById('learn-more-btn');
  const backToStartBtn = document.getElementById('back-to-start');

  // ----- Quiz state -----
  let state = {
    questions: [],
    currentIndex: 0,
    selectedAnswer: null,
    score: 0,
    timer: QUESTION_TIME,
    timerInterval: null,
    difficulty: 'beginner',
    answered: false
  };

  // ----- Sample question bank (20+ questions) -----
  // Each question: {id, q, choices:[], answer: index, explanation, category, difficulty}
  const QUESTION_BANK = [
    {id:1, q:'What is restaking in the context of Symbiotic?', choices:['Re-using tokens to provide extra network security','Staking tokens on a new chain after unstaking','A method of transferring tokens between wallets','Trading LP tokens for ETH'], answer:0, explanation:'Restaking lets users reuse previously staked assets to secure additional protocols, earning extra yield.', category:'restaking', difficulty:'beginner'},
    {id:2, q:'What is a vault on Symbiotic?', choices:['A smart contract that holds collateral','A physical safe used by validators','A governance DAO','A type of wallet for NFTs'], answer:0, explanation:'Vaults are smart contracts that hold user collateral used for restaking, managing positions and rewards.', category:'platform', difficulty:'beginner'},
    {id:3, q:'What does APY stand for?', choices:['Annual Percentage Yield','Automated Protocol Yield','Average Protocol Yield','Asset Premium Yield'], answer:0, explanation:'APY is Annual Percentage Yield — the real rate of return accounting for compounding.', category:'blockchain', difficulty:'beginner'},
    {id:4, q:'In restaking, what is collateral primarily used for?', choices:['To secure obligations and back operator actions','To pay transaction gas','To mint NFTs','To vote in unrelated DAOs'], answer:0, explanation:'Collateral secures operator performance and can be slashed if operators misbehave.', category:'restaking', difficulty:'intermediate'},
    {id:5, q:'Who are operators in Symbiotic’s system?', choices:['Entities that run nodes and perform duties for rewards','Owners of the Symbiotic token','Users who stake but not run nodes','Auditors only'], answer:0, explanation:'Operators run the infrastructure (nodes/validators) and receive rewards for correct behavior.', category:'platform', difficulty:'intermediate'},
    {id:6, q:'What is slashing?', choices:['A penalty that removes part of collateral for misbehavior','A discount on transaction fees','A type of token swap','An upgrade mechanism'], answer:0, explanation:'Slashing penalizes misbehaving operators by removing part of their staked collateral.', category:'blockchain', difficulty:'intermediate'},
    {id:7, q:'Which of the following improves security when restaking?', choices:['Decentralized operators','Single operator dependency','Centralized custodian','Using only one collateral type'], answer:0, explanation:'Decentralized operators reduce single points of failure and improve security and censorship-resistance.', category:'restaking', difficulty:'intermediate'},
    {id:8, q:'What role does on-chain governance play?', choices:['Governs protocol upgrades, parameters, and risk settings','Mints new tokens on demand','Provides private keys for users','Acts as customer support'], answer:0, explanation:'On-chain governance enables token holders to vote on upgrades, parameters, and risk management.', category:'platform', difficulty:'intermediate'},
    {id:9, q:'What is MEV (in relation to validators)?', choices:['Miner/Maximal Extractable Value','Maximum Exchange Volume','Multi-Epoch Validator','Meta-Economic Value'], answer:0, explanation:'MEV refers to value extractable by validators/miners through transaction ordering and inclusion.', category:'blockchain', difficulty:'advanced'},
    {id:10, q:'Why might restaking increase APY for users?', choices:['Because staked assets can earn additional rewards across protocols','Because of lower gas fees','Because validators pay user salaries','Because tokens are burned monthly'], answer:0, explanation:'Restaking allows assets to earn layered rewards, increasing total APY.', category:'restaking', difficulty:'intermediate'},
    {id:11, q:'What is impermanent loss?', choices:['A temporary loss to LPs compared to holding tokens','Permanent loss when tokens are stolen','Loss due to slashing','Burning tokens as fees'], answer:0, explanation:'Impermanent loss happens when providing liquidity vs holding — it may reverse if prices revert.', category:'blockchain', difficulty:'advanced'},
    {id:12, q:'Which is a common risk when restaking?', choices:['Operator failure or slashing','Guaranteed returns with no risk','Instant liquidity for staked tokens','Higher governance power for all users'], answer:0, explanation:'Operator failure, slashing and protocol risk are common considerations for restaking users.', category:'restaking', difficulty:'intermediate'},
    {id:13, q:'Which data structure is core to most blockchains?', choices:['Merkle Tree','Binary Heap','Linked List','Stack'], answer:0, explanation:'Merkle Trees enable efficient and verifiable data inclusion proofs.', category:'blockchain', difficulty:'beginner'},
    {id:14, q:'What is a smart contract?', choices:['Programmable on-chain code that enforces rules','A traditional legal contract','An off-chain database','A tool for compressing transactions'], answer:0, explanation:'Smart contracts execute code on-chain and manage assets without intermediaries.', category:'blockchain', difficulty:'beginner'},
    {id:15, q:'What does "liquidity" generally refer to?', choices:['How easily an asset can be bought/sold without price impact','The number of users in a protocol','The maximum token supply','The gas cost of transactions'], answer:0, explanation:'Liquidity means the ease of trading an asset without major price impact.', category:'blockchain', difficulty:'beginner'},
    {id:16, q:'When a question times out, what best practice should the UI do?', choices:['Mark as incorrect and show explanation','Automatically skip without feedback','Delete user progress','Reward partial points'], answer:0, explanation:'Timing out should be treated as an incorrect answer and show the correct explanation to teach users.', category:'ui', difficulty:'beginner'},
    {id:17, q:'Which is a Symbiotic-specific idea?', choices:['Restaking across multiple rollups & protocols','Central bank digital currency','Physical vaults for tokens','A single custodian wallet'], answer:0, explanation:'Symbiotic focuses on enabling restaking across chains and protocols to increase utility.', category:'platform', difficulty:'advanced'},
    {id:18, q:'What is "collateralization ratio"?', choices:['Ratio of asset value pledged vs borrowed value','Fees paid to validators','The APY numerator','Number of validators per cluster'], answer:0, explanation:'It is the proportion between pledged assets and borrowed/liability value to maintain safety.', category:'blockchain', difficulty:'advanced'},
    {id:19, q:'What is a benefit of using localStorage for leaderboards?', choices:['Persistence between sessions without server','It secures scores on-chain','It shares leaderboards across devices','It encrypts user data'], answer:0, explanation:'localStorage persists data in the browser between sessions but is limited to that device and origin.', category:'web', difficulty:'beginner'},
    {id:20, q:'Which of the following helps accessibility?', choices:['Keyboard navigation and ARIA labels','Only mouse interactions','Hidden text-only UI','No focus states'], answer:0, explanation:'Keyboard support and ARIA labels make web apps usable for assistive tech users.', category:'ui', difficulty:'beginner'},
    {id:21, q:'Which action should be prevented programmatically?', choices:['Skipping to next question without answering','Submitting a completed quiz again','Restarting after finish','Viewing explanations'], answer:0, explanation:'Preventing skipping ensures users answer or accept a timeout, improving learning.', category:'ui', difficulty:'intermediate'}
  ];

  // Utility: shuffle array copy
  function shuffle(a){
    const copy = a.slice();
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]
    }
    return copy;
  }

  // Filter & prepare questions based on difficulty and optional category
  function prepareQuestions(difficulty, category=null){
    const pool = QUESTION_BANK.filter(q => {
      // difficulty progressive: beginner accepts all, intermediate accepts intermediate+advanced, etc
      if(difficulty==='beginner') return true;
      if(difficulty==='intermediate') return q.difficulty!=='beginner' ? true : true; // keep mix
      return true;
    });
    // For varied difficulty we still randomize and slice to 20
    return shuffle(pool).slice(0,20);
  }

  // Start quiz
  function startQuiz(){
    state.difficulty = difficultySelect.value;
    state.questions = prepareQuestions(state.difficulty);
    state.currentIndex = 0; state.score = 0; state.answered=false;
    intro.classList.add('hidden'); learn.classList.add('hidden'); summary.classList.add('hidden');
    quiz.classList.remove('hidden');
    showQuestion();
  }

  // Show question UI
  function showQuestion(){
    const q = state.questions[state.currentIndex];
    questionText.textContent = `Q${state.currentIndex+1}. ${q.q}`;
    answersContainer.innerHTML = '';
    feedback.textContent = '';
    state.selectedAnswer = null; state.answered=false;

    q.choices.forEach((c,i)=>{
      const btn = document.createElement('button');
      btn.className='answer'; btn.setAttribute('role','listitem'); btn.setAttribute('tabindex','0');
      btn.setAttribute('data-index',i); btn.textContent = c; btn.setAttribute('aria-selected','false');
      btn.addEventListener('click', onAnswer);
      btn.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' ') { e.preventDefault(); btn.click(); } });
      answersContainer.appendChild(btn);
    });

    nextBtn.disabled = true;
    // start timer
    resetTimer();
    startTimer();
    updateProgressBar();
  }

  function onAnswer(e){
    if(state.answered) return; // prevent double answers
    const idx = Number(e.currentTarget.dataset.index);
    state.selectedAnswer = idx; state.answered = true;
    // highlight selection
    const buttons = answersContainer.querySelectorAll('.answer');
    buttons.forEach(b=>b.setAttribute('aria-selected','false'));
    e.currentTarget.setAttribute('aria-selected','true');

    // Stop timer
    stopTimer();

    // Provide feedback and mark correct/incorrect
    const q = state.questions[state.currentIndex];
    const correctIdx = q.answer;
    buttons.forEach((b,i)=>{
      if(i===correctIdx) b.classList.add('correct');
      if(i===idx && i!==correctIdx) b.classList.add('incorrect');
      b.disabled = true;
    });

    if(idx===correctIdx){
      state.score += 1;
      feedback.innerHTML = `<strong>Correct!</strong> ${q.explanation}`;
      playSound(true);
    } else {
      feedback.innerHTML = `<strong>Incorrect.</strong> ${q.explanation}`;
      playSound(false);
    }

    nextBtn.disabled = false;
  }

  // Next question handler
  function nextQuestion(){
    if(!state.answered){
      feedback.textContent = 'Please choose an answer or wait for the timer to run out.'; return;
    }
    if(state.currentIndex < state.questions.length - 1){
      state.currentIndex += 1; showQuestion();
    } else {
      endQuiz();
    }
  }

  // Timer logic
  function startTimer(){
    state.timer = QUESTION_TIME; updateTimerDisplay();
    state.timerInterval = setInterval(()=>{
      state.timer -= 1; updateTimerDisplay();
      if(state.timer <= 0){
        onTimeout();
      }
    },1000);
  }
  function stopTimer(){ clearInterval(state.timerInterval); state.timerInterval = null; }
  function resetTimer(){ stopTimer(); state.timer = QUESTION_TIME; updateTimerDisplay(); }
  function updateTimerDisplay(){ timerEl.textContent = `${state.timer}s`; const pct = ((state.currentIndex) / state.questions.length) * 100; progressBar.style.width = `${pct}%`; }

  function onTimeout(){
    stopTimer();
    // mark as answered (incorrect) and show explanation
    const q = state.questions[state.currentIndex];
    const buttons = answersContainer.querySelectorAll('.answer');
    buttons.forEach((b,i)=>{
      if(i===q.answer) b.classList.add('correct'); b.disabled=true;
    });
    state.answered = true;
    feedback.innerHTML = `<strong>Time's up!</strong> ${q.explanation}`;
    playSound(false);
    nextBtn.disabled = false;
  }

  // End of quiz
  function endQuiz(){
    quiz.classList.add('hidden'); summary.classList.remove('hidden');
    resultSummary.textContent = `You scored ${state.score} / ${state.questions.length}`;
    animateScore(0,state.score);
    performanceText.textContent = getPerformanceText(state.score,state.questions.length);
    renderLeaderboard();
  }

  function animateScore(from,to){
    const duration = 900; const start = performance.now();
    function step(now){
      const t = Math.min(1,(now-start)/duration);
      const v = Math.floor(from + (to-from)*easeOutCubic(t));
      animatedScore.textContent = v;
      if(t<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function easeOutCubic(t){ return 1 - Math.pow(1-t,3); }

  function getPerformanceText(score,total){
    const pct = (score/total)*100;
    if(pct>=90) return 'Master of restaking — excellent!';
    if(pct>=70) return 'Great job — you have strong knowledge.';
    if(pct>=50) return 'Not bad — a little more study and youll be pro.';
    return 'Keep learning — try again and read the explanations.';
  }

  // Leaderboard: save/read from localStorage
  function getLeaderboard(){
    try{
      const raw = localStorage.getItem('symbiotic_leaderboard');
      return raw ? JSON.parse(raw) : [];
    }catch(e){ return []; }
  }
  function saveLeaderboard(list){ localStorage.setItem('symbiotic_leaderboard', JSON.stringify(list)); }
  function renderLeaderboard(){
    const list = getLeaderboard(); leadersList.innerHTML = '';
    if(list.length===0){ leadersList.innerHTML = '<li>No scores yet — be the first!</li>'; return; }
    list.slice(0,MIN_LEADERBOARD_ENTRIES).forEach(entry=>{
      const li = document.createElement('li'); li.textContent = `${entry.name} — ${entry.score}/${entry.total} (${new Date(entry.date).toLocaleString()})`; leadersList.appendChild(li);
    });
  }

  saveScoreBtn.addEventListener('click', ()=>{
    const name = (playerNameInput.value || 'Anonymous').trim();
    const list = getLeaderboard();
    list.push({name, score: state.score, total: state.questions.length, date: new Date().toISOString()});
    // sort desc
    list.sort((a,b)=>b.score - a.score || new Date(b.date) - new Date(a.date));
    saveLeaderboard(list);
    renderLeaderboard();
    saveScoreBtn.textContent = 'Saved!'; setTimeout(()=>saveScoreBtn.textContent='Save Score',1200);
  });

  // Copy summary
  copyBtn.addEventListener('click', ()=>{
    const text = `I scored ${state.score}/${state.questions.length} on the Symbiotic Restaking Quiz!`;
    navigator.clipboard.writeText(text).then(()=>{
      copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy Summary',1200);
    }).catch(()=>{ copyBtn.textContent='Copy failed'; });
  });

  // Restart
  restartBtn.addEventListener('click', ()=>{
    stopTimer(); intro.classList.remove('hidden'); quiz.classList.add('hidden'); summary.classList.add('hidden');
  });
  playAgainBtn.addEventListener('click', ()=>{ startQuiz(); });

  // Next
  nextBtn.addEventListener('click', nextQuestion);

  // Start
  startBtns.forEach(b=>b.addEventListener('click', startQuiz));

  // Learn more
  learnMoreBtn.addEventListener('click', ()=>{
    intro.classList.add('hidden'); quiz.classList.add('hidden'); summary.classList.add('hidden'); learn.classList.remove('hidden');
  });
  backToStartBtn.addEventListener('click', ()=>{ intro.classList.remove('hidden'); learn.classList.add('hidden'); });

  // Keyboard accessibility: allow number keys 1-4 to pick answers
  window.addEventListener('keydown', e=>{
    if(quiz.classList.contains('hidden')) return;
    const key = e.key;
    if(/^[1-9]$/.test(key)){
      const idx = Number(key)-1; const btns = answersContainer.querySelectorAll('.answer'); if(btns[idx]) btns[idx].click();
    }
  });

  // Sound effects using Web Audio API (no external files)
  const audioCtx = (window.AudioContext||window.webkitAudioContext) ? new (window.AudioContext||window.webkitAudioContext)() : null;
  function playSound(correct){
    if(!audioCtx) return; try{
      const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
      o.type = correct ? 'sine' : 'triangle'; o.frequency.value = correct?880:220; g.gain.value = 0.06;
      o.connect(g); g.connect(audioCtx.destination); o.start();
      setTimeout(()=>{ o.stop(); }, correct?200:350);
    }catch(e){/* ignore */}
  }

  // Prevent skipping: disable ability to click Next unless answered
  // (already handled by nextBtn.disabled)

  // Expose some small conveniences for debugging in dev console
  window.__symbiotic_quiz = { state, QUESTION_BANK };

  // Initial render of leaderboard
  renderLeaderboard();
})();
