(() => {
  'use strict';
  const services = window.IPTelServices || [];
  const root = document.createElement('aside');
  root.className = 'ipt-assist';
  root.setAttribute('aria-label', 'IP-Tel assistant');
  const paths = {
    chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8m-8 3h5"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-4 0h8"/>',
    sound:'<path d="M4 9h4l5-4v14l-5-4H4zm12 0q3 3 0 6m2-9q6 6 0 12"/>',
    send:'<path d="m3 4 18 8-18 8 4-8zm4 8h14"/>',
    arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>'
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[key]+'</svg>';
  let liveUrl;
  try {
    const candidate = new URL(window.IPTelLiveAvatar?.embedUrl || '');
    if (candidate.protocol === 'https:' && candidate.hostname === 'embed.liveavatar.com' && candidate.pathname.startsWith('/v1/')) liveUrl = candidate;
  } catch (_) {}
  if (liveUrl) {
    root.classList.add('ia-live-mode');
    root.innerHTML = '<section class="ia-panel" id="ipt-assistant-panel" aria-label="IP-Tel guided assistant" hidden><div class="ia-head"><div class="ia-live-title">IP-Tel Virtual Assistant</div><button class="ia-close" type="button" aria-label="Close assistant">'+icon('close')+'</button></div><div class="ia-live-frame-wrap"></div></section><button class="ia-launch" type="button" aria-expanded="false" aria-controls="ipt-assistant-panel">'+icon('chat')+'<span>Talk to IP-Tel</span></button>';
    document.body.appendChild(root);
    const launch = root.querySelector('.ia-launch'), panel = root.querySelector('.ia-panel'), wrap = root.querySelector('.ia-live-frame-wrap'), close = root.querySelector('.ia-close');
    function dismiss() {
      wrap.replaceChildren();
      panel.hidden = true;
      launch.setAttribute('aria-expanded', 'false');
      root.classList.remove('is-open');
      launch.focus();
    }
    launch.addEventListener('click', () => {
      panel.hidden = false;
      root.classList.add('is-open');
      launch.setAttribute('aria-expanded', 'true');
      const frame = document.createElement('iframe');
      frame.src = liveUrl.href;
      frame.title = 'IP-Tel live video assistant';
      frame.allow = 'microphone';
      wrap.replaceChildren(frame);
      close.focus();
    });
    close.addEventListener('click', dismiss);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') dismiss(); });
    return;
  }
  root.innerHTML =
    '<section class="ia-panel" id="ipt-assistant-panel" aria-label="IP-Tel guided assistant" hidden>'+
      '<div class="ia-head"><div class="ia-portrait"><img src="assistant-avatar.svg" alt=""></div>'+
      '<div><p class="ia-name">IP-Tel Assistant</p><p class="ia-sub"><span class="ia-dot"></span> Virtual sales help</p></div>'+
      '<button class="ia-close" type="button" aria-label="Close assistant">'+icon('close')+'</button></div>'+
      '<div class="ia-rep-stage"><img src="virtual-rep.jpg" alt="Illustrative portrait of a virtual representative"><div class="ia-rep-overlay"><span>Virtual representative</span><button class="ia-welcome-audio" type="button">▶ Listen</button></div></div>'+
    '<div class="ia-tabs" aria-label="Assistant views"><button type="button" class="ia-tab" data-view="chat" aria-pressed="true">Chat</button><button type="button" class="ia-tab" data-view="services" aria-pressed="false">View services</button></div>'+
      '<div class="ia-chat"><div class="ia-log" role="log" aria-live="polite" aria-label="Conversation"></div>'+
      '<div class="ia-compose"><form class="ia-form"><input aria-label="Your message" placeholder="Ask about IP-Tel…" maxlength="500" required><button class="ia-send" type="submit" aria-label="Send message">'+icon('send')+'</button></form>'+
      '<div class="ia-tools"><button class="ia-mic" type="button" aria-label="Start voice input" title="Start voice input" aria-pressed="false">'+icon('mic')+'</button>'+
      '<button class="ia-sound" type="button" aria-label="Read replies aloud" title="Read replies aloud" aria-pressed="false">'+icon('sound')+'</button>'+
      '<select class="ia-lang" aria-label="Voice language"><option value="en-US">English</option><option value="ur-PK">Urdu</option></select></div>'+
      '<p class="ia-note">Guided replies. Voice may use your browser’s speech service.</p></div></div>'+
      '<div class="ia-directory" hidden><label class="ia-search">'+icon('search')+'<input type="search" aria-label="Search services" placeholder="Search services"></label><div class="ia-list"></div>'+
      '<a class="ia-all-link" href="what-we-do.html#service-directory">Open full services page '+icon('arrow')+'</a></div>'+
    '</section>'+
    '<button class="ia-launch" type="button" aria-expanded="false" aria-controls="ipt-assistant-panel">'+icon('chat')+'<span>Ask IP-Tel</span></button>';
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const panel=$('.ia-panel'), launch=$('.ia-launch'), chat=$('.ia-chat'), directory=$('.ia-directory');
  const log=$('.ia-log'), input=$('.ia-form input'), mic=$('.ia-mic'), sound=$('.ia-sound'), search=$('.ia-search input');
  let speak=false, recognition=null, listening=false;
  function element(tag, cls, text) {
    const node=document.createElement(tag);
    if (cls) node.className=cls;
    if (text) node.textContent=text;
    return node;
  }
  function view(name) {
    chat.hidden=name!=='chat';
    directory.hidden=name!=='services';
    root.querySelectorAll('.ia-tab').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
    if (name==='services') { stopVoice(); search.focus(); }
    else input.focus();
  }
  function bubble(text, user=false) {
    const b=element('div','ia-msg'+(user?' user':''),text);
    log.appendChild(b);
    log.scrollTop=log.scrollHeight;
    return b;
  }
  function serviceCard(s) {
    const a=element('a','ia-service');
    a.href=s.page;
    a.append(element('small','',s.type),element('strong','',s.name+' ↗'),element('span','',s.description));
    return a;
  }
  function renderDirectory() {
    const list=$('.ia-list');
    list.replaceChildren();
    const q=search.value.trim().toLowerCase();
    const matches=services.filter(s=>(s.name+' '+s.description+' '+s.type+' '+s.terms.join(' ')).toLowerCase().includes(q));
    matches.forEach(s=>list.appendChild(serviceCard(s)));
    if (!matches.length) list.appendChild(element('p','ia-empty','No matching services. Try another search.'));
  }
  function say(text) {
    if (!speak || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='en-US';
    window.speechSynthesis.speak(u);
  }
  function answer(question) {
    const q=question.trim();
    if (!q) return;
    bubble(q,true);
    const normalized=q.toLowerCase();
    if (/^(i am a customer|new customer)$/i.test(q)) {
      const reply = /new customer/i.test(q)
        ? 'Welcome! I can help you explore IP-Tel solutions or connect with our sales team.'
        : 'Welcome back. You can explore services, or contact the IP-Tel team for help with your account.';
      const b = bubble(reply);
      const a = element('a','ia-text-link','Contact IP-Tel →'); a.href='contact.html'; b.appendChild(a);
      say(reply); log.scrollTop=log.scrollHeight; return;
    }

    const matches=services.filter(s=>s.terms.some(t=>new RegExp('(^|[^a-z])'+t+'([^a-z]|$)','i').test(normalized)));
    if (matches.length) {
      const text=matches.length===1?matches[0].description:'Here are the matching services.';
      const b=bubble(text);
      matches.forEach(s=>b.appendChild(serviceCard(s)));
      say(text);
    } else if (/service|solution|offer|what do you|all|سروس|خدمات/i.test(q)) {
      const b=bubble('Here are the IP-Tel services and solutions. Select any item to open its page.');
      services.forEach(s=>b.appendChild(serviceCard(s)));
      const button=element('button','ia-browse','Browse services');
      button.type='button';
      button.addEventListener('click',()=>view('services'));
      b.appendChild(button);
      say('Here are the IP-Tel services and solutions.');
    } else if (/contact|email|phone|address|office|reach|رابطہ/i.test(q)) {
      const b=bubble('Contact IP-Tel at +92 (21) 34390005 or info@ipteltechnologies.com.');
      const a=element('a','ia-text-link','Open Contact Us →'); a.href='contact.html'; b.appendChild(a);
      say('You can find our details on the contact page.');
    } else {
      const b=bubble('I can help you explore IP-Tel services, solutions and support. Browse the directory or contact the team for other questions.');
      const button=element('button','ia-browse','Browse services');
      button.type='button'; button.addEventListener('click',()=>view('services')); b.appendChild(button);
      say('I can help you explore IP-Tel services and solutions.');
    }
    log.scrollTop=log.scrollHeight;
  }
  bubble('Hello! What would you like to explore today?');
  const quick=element('div','ia-quick');
  ['I am a customer','New customer','Explore services','Contact sales'].forEach(label=>{
    const b=element('button','',label); b.type='button';
    b.addEventListener('click',()=>{quick.remove(); answer(label);});
    quick.appendChild(b);
  });
  log.appendChild(quick);
  function stopVoice() {
    if (recognition) { try { recognition.abort(); } catch (_) {} recognition=null; }
    listening=false;
    mic.setAttribute('aria-pressed','false'); mic.setAttribute('aria-label','Start voice input'); mic.title='Start voice input';
  }
  function toggle(open) {
    panel.hidden=!open;
    root.classList.toggle('is-open',open);
    launch.setAttribute('aria-expanded',String(open));
    if (open) view('chat');
    else {
      stopVoice();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      launch.focus();
    }
  }
  launch.addEventListener('click',()=>toggle(true));
  $('.ia-close').addEventListener('click',()=>toggle(false));
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden) toggle(false);});
  root.querySelectorAll('.ia-tab').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
  search.addEventListener('input',renderDirectory);
  renderDirectory();
  $('.ia-form').addEventListener('submit',e=>{
    e.preventDefault(); const q=input.value; input.value=''; quick.remove(); answer(q);
  });
  const welcomeAudio = $('.ia-welcome-audio');
  welcomeAudio.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) { bubble('Audio playback is unavailable in this browser.'); return; }
    window.speechSynthesis.cancel();
    const greeting = new SpeechSynthesisUtterance('Hello, welcome to IP-Tel Technologies. How can I help you today?');
    greeting.lang='en-US'; window.speechSynthesis.speak(greeting);
  });
  sound.addEventListener('click',()=>{
    if (!('speechSynthesis' in window)) { bubble('Read-aloud is unavailable in this browser.'); return; }
    speak=!speak;
    sound.setAttribute('aria-pressed',String(speak));
    sound.setAttribute('aria-label',speak?'Turn off read-aloud':'Read replies aloud');
    if (!speak) window.speechSynthesis.cancel(); else say('Read aloud is on.');
  });
  mic.addEventListener('click',()=>{
    if (listening) { stopVoice(); return; }
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if (!SpeechRecognition) { bubble('Voice input is unavailable in this browser. Please type your question.'); return; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    recognition=new SpeechRecognition();
    recognition.lang=$('.ia-lang').value;
    recognition.interimResults=false;
    recognition.onresult=e=>{input.value=e.results[0][0].transcript; input.focus();};
    recognition.onerror=()=>{bubble('Voice input could not start. Check microphone permission or type your question.'); stopVoice();};
    recognition.onend=()=>{listening=false; recognition=null; mic.setAttribute('aria-pressed','false'); mic.setAttribute('aria-label','Start voice input'); mic.title='Start voice input';};
    try {
      recognition.start(); listening=true;
      mic.setAttribute('aria-pressed','true'); mic.setAttribute('aria-label','Stop voice input'); mic.title='Stop voice input';
    } catch (_) { stopVoice(); bubble('Voice input could not start. Please type your question.'); }
  });
})();
