(() => {
  "use strict";
  const css=document.createElement("link");css.rel="stylesheet";css.href="live-voice.css?v=1";document.head.append(css);
  const paths={mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-4 0h8"/>',muted:'<path d="m3 3 18 18M9 9v3a3 3 0 0 0 5 2m1-6V6a3 3 0 0 0-6-1M6 11v1a6 6 0 0 0 10 4m-4 2v3m-4 0h8"/>',sound:'<path d="M4 9h4l5-4v14l-5-4H4zm12 0q3 3 0 6m2-9q6 6 0 12"/>',silent:'<path d="M4 9h4l5-4v14l-5-4H4m12 0 5 5m0-5-5 5"/>',send:'<path d="m3 4 18 8-18 8 4-8zm4 8h14"/>'};
  const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k]}</svg>`;
  const root=document.createElement("aside");root.className="iva";root.setAttribute("aria-label","IP-Tel AI assistant");
  root.innerHTML=`
    <button type="button" class="iva-launch" aria-expanded="false" aria-controls="iptel-live-voice"><img src="voice-avatar-idle.webp" alt=""><span>Meet Iman<small>IP-TEL AI ASSISTANT</small></span></button>
    <section id="iptel-live-voice" class="iva-panel" aria-label="Iman, IP-Tel AI assistant" hidden>
      <div class="iva-header"><div class="iva-brand"><div class="iva-mark">i.</div><div><p class="iva-title">Iman</p><p class="iva-kicker">IP-Tel AI representative</p></div></div><button class="iva-close" aria-label="Close assistant" type="button">×</button></div>
      <div class="iva-stage"><img src="voice-avatar-idle.webp" alt="Illustrative assistant portrait"><video class="iva-video" autoplay playsinline muted hidden aria-label="Live Simli avatar"></video><div class="iva-live"><i></i><span role="status">Ready to connect</span></div><p class="iva-stage-caption">Preview portrait · live video when connected</p></div>
      <div class="iva-intro"><h3>Let's talk technology.</h3><p>Ask about IP-Tel's products, services or support in English, Urdu or Roman Urdu.</p></div>
      <div class="iva-connect"><div class="iva-challenge" hidden></div><label class="iva-code-label" hidden>Review access code<input type="password" autocomplete="off" class="iva-code" placeholder="Enter review access code" aria-label="Review access code"></label><button class="iva-primary" type="button">${icon("mic")} Start conversation</button><p class="iva-readonly">Microphone activates only when you start. Voice is processed by our AI and avatar providers. Sessions last up to 5 minutes.</p><p class="iva-error" role="alert" hidden></p></div>
      <div class="iva-suggest"><a href="products.html">Explore products &amp; platforms <span>↗</span></a><a href="contact.html?intent=discovery">Talk with sales <span>↗</span></a><a href="support.html">Get technical support <span>↗</span></a></div>
      <div class="iva-log" role="log" aria-live="polite" hidden></div><form class="iva-form" hidden><input placeholder="English or Roman Urdu…" maxlength="500" aria-label="Your question" required autocomplete="off"><button class="iva-send" aria-label="Send question" type="submit">${icon("send")}</button></form><button class="iva-audio-retry" hidden type="button">Enable assistant audio</button>
      <div class="iva-controls" hidden><button class="iva-tool iva-mic" type="button" aria-label="Mute microphone" aria-pressed="true">${icon("mic")}</button><button class="iva-tool iva-sound" type="button" aria-label="Mute assistant audio" aria-pressed="true">${icon("sound")}</button><button class="iva-end" type="button">End conversation</button></div>
      <div class="iva-footer">AI-powered assistant · Please don't share confidential information.<br>Prefer a person? <a href="contact.html">Contact our team</a>.</div>
    </section>`;
  document.body.append(root);
  const $=s=>root.querySelector(s), panel=$(".iva-panel"),launch=$(".iva-launch"), start=$(".iva-primary"), state=$(".iva-live span"), err=$(".iva-error"), log=$(".iva-log"), video=$(".iva-video"), form=$(".iva-form"), mic=$(".iva-mic"), sound=$(".iva-sound"), code=$(".iva-code");
  let room=null, generation=0, busy=false, config=null, turnstileToken="", challengeId=null, soundOn=true, timer=null, sdkPromise=null, vendorPromise=null;
  let tracks=new Map(), seen=new Set();
  const showError=m=>{err.hidden=!m;err.textContent=m||"";};
  const setState=m=>state.textContent=m;
  function bubble(text, who="assistant") {
    if(!text?.trim())return;
    const el=document.createElement("div");el.className="iva-msg"+(who==="user"?" user":"");el.textContent=text;
    log.append(el);log.scrollTop=log.scrollHeight;
  }
  function setConnected(value) {
    root.classList.toggle("iva-connected",value);
    log.hidden=form.hidden=$(".iva-controls").hidden=!value;
    if(!value){video.hidden=true;$(".iva-stage-caption").textContent="Preview portrait · live video when connected";$(".iva-audio-retry").hidden=true;}
  }
  function loadScript(src, globalName) {
    return new Promise((resolve,reject)=>{
      if(window[globalName])return resolve(window[globalName]);
      const s=document.createElement("script");s.src=src;s.async=true;s.onload=()=>window[globalName]?resolve(window[globalName]):reject(new Error("Service library unavailable."));s.onerror=()=>reject(new Error("Service library could not load."));document.head.append(s);
    });
  }
  async function loadConfig(){
    const seq=generation;
    try{
      const response=await fetch("/api/voice-session",{cache:"no-store"});
      if(!response.ok)throw new Error("Service unavailable");
      const next=await response.json();
      if(seq!==generation||panel.hidden)return;
      config=next;
      if(next.mode==="unavailable"){start.disabled=true;setState("Preview");showError("Live voice is awaiting provider setup. You can still explore the links below.");return}
      if(next.mode==="review"){$(".iva-code-label").hidden=false;start.disabled=false;setState("Private review");return}
      if(next.mode==="public"&&next.siteKey){
        start.disabled=true;$(".iva-challenge").hidden=false;setState("Security check");
        const ts=await (vendorPromise||=loadScript("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit","turnstile"));
        if(seq!==generation||panel.hidden)return;
        if(challengeId===null)challengeId=ts.render($(".iva-challenge"),{sitekey:next.siteKey,action:"voice",theme:"dark",callback:t=>{turnstileToken=t;start.disabled=false;setState("Ready to connect");}, "expired-callback":()=>{turnstileToken="";start.disabled=true;},"error-callback":()=>{showError("Security check failed. Please reopen the assistant.");start.disabled=true;}});
        return;
      }
      throw new Error("Service unavailable");
    }catch(e){if(seq===generation&&!panel.hidden){start.disabled=true;setState("Preview");showError("Live voice is not configured yet. You can still explore IP-Tel below.");}}
  }
  function resetChallenge(){turnstileToken="";if(challengeId!==null){try{window.turnstile?.remove(challengeId)}catch{}challengeId=null}$(".iva-challenge").hidden=true;}
  async function stop(value="Ready to connect"){
    generation++;clearTimeout(timer);timer=null;busy=false;
    const current=room;room=null;
    for(const [track,el] of tracks){try{track.detach(el)}catch{}if(el!==video)el.remove();}
    tracks.clear();video.srcObject=null;seen.clear();setConnected(false);
    if(current)try{await current.disconnect()}catch{}
    setState(value);start.disabled=false;showError("");code.value="";$(".iva-code-label").hidden=true;
    resetChallenge();config=null;
    if(!panel.hidden)loadConfig();
  }
  function open(){panel.hidden=false;launch.hidden=true;launch.setAttribute("aria-expanded","true");start.disabled=true;loadConfig();$(".iva-close").focus()}
  function close(){panel.hidden=true;launch.hidden=false;launch.setAttribute("aria-expanded","false");stop();launch.focus()}
  launch.addEventListener("click",open);$(".iva-close").addEventListener("click",close);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)close()});
  window.addEventListener("pagehide",()=>{if(room)room.disconnect()});
  async function startConversation(){
    if(busy||room||!config||config.mode==="unavailable")return;
    const accessCode=code.value;
    if(config.mode==="review"&&!accessCode){showError("Enter the private review access code.");code.focus();return}
    busy=true;start.disabled=true;showError("");setState("Connecting…");const seq=++generation;
    try{
      const resp=await fetch("/api/voice-session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({accessCode,turnstileToken})});
      const data=await resp.json();code.value="";
      if(!resp.ok)throw new Error(data.error||"Voice connection unavailable.");
      const LK=await (sdkPromise||=loadScript("https://cdn.jsdelivr.net/npm/livekit-client@2.26.3/dist/livekit-client.umd.min.js","LivekitClient"));
      if(seq!==generation||panel.hidden)return;
      const r=new LK.Room({adaptiveStream:true,dynacast:true});room=r;tracks.clear();seen.clear();log.replaceChildren();soundOn=true;
      sound.innerHTML=icon("sound");sound.setAttribute("aria-pressed","true");sound.setAttribute("aria-label","Mute assistant audio");
      const valid=()=>r===room&&seq===generation;
      function handleTrack(track){
        if(!valid()||tracks.has(track))return;
        if(track.kind==="video"){track.attach(video);video.hidden=false;$(".iva-stage-caption").textContent="Live AI avatar";tracks.set(track,video);clearTimeout(timer)}
        if(track.kind==="audio"){const el=track.attach();el.autoplay=true;el.muted=!soundOn;el.hidden=true;root.appendChild(el);tracks.set(track,el);}
      }
      r.on(LK.RoomEvent.TrackSubscribed,handleTrack);
      r.on(LK.RoomEvent.TrackUnsubscribed,track=>{const el=tracks.get(track);if(el){track.detach(el);if(el===video){video.hidden=true;$(".iva-stage-caption").textContent="Avatar video unavailable";}else el.remove();tracks.delete(track);}});
      r.on(LK.RoomEvent.ParticipantAttributesChanged,(changed,participant)=>{
        if(!valid())return;
        const s=participant?.attributes?.["lk.agent.state"];
        if(s)setState({initializing:"Starting assistant…",idle:"Connected",listening:"Listening",thinking:"Thinking…",speaking:"Speaking"}[s]||"Connected");
      });
      r.on(LK.RoomEvent.AudioPlaybackStatusChanged,()=>{if(valid())$(".iva-audio-retry").hidden=!!r.canPlaybackAudio});
      r.on(LK.RoomEvent.Disconnected,()=>{if(valid())stop("Disconnected");});
      r.on(LK.RoomEvent.Reconnecting,()=>{if(valid())setState("Reconnecting…")});
      r.on(LK.RoomEvent.Reconnected,()=>{if(valid())setState("Connected")});
      r.registerTextStreamHandler("lk.transcription", async (reader,participant)=>{
        try{const a=reader.info.attributes||{},text=await reader.readAll();if(!valid()||a["lk.transcription_final"]==="false")return;
          const id=a["lk.segment_id"]||reader.info.id;if(id&&seen.has(id))return;if(id)seen.add(id);
          bubble(text,participant.identity===r.localParticipant.identity?"user":"assistant");
        }catch{}
      });
      // No prerecorded animation, browser synthesis or imitation of a live response.
      await r.connect(data.serverUrl,data.participantToken);
      if(!valid()){await r.disconnect();return}
      setConnected(true);setState("Waiting for assistant…");
      for(const p of r.remoteParticipants.values())for(const pub of p.trackPublications.values())if(pub.track)handleTrack(pub.track);
      try{await r.startAudio()}catch{$(".iva-audio-retry").hidden=false}
      try{await r.localParticipant.setMicrophoneEnabled(true);mic.innerHTML=icon("mic");mic.setAttribute("aria-pressed","true");mic.setAttribute("aria-label","Mute microphone")}catch{mic.innerHTML=icon("muted");mic.setAttribute("aria-pressed","false");mic.setAttribute("aria-label","Unmute microphone");bubble("Microphone is unavailable. You can type your question or allow microphone access.");}
      busy=false;
      timer=setTimeout(()=>{if(valid()&&video.hidden){bubble("The live avatar has not connected yet. End the session and try again.");setState("Avatar unavailable");}},35000);
    }catch(e){
      if(seq!==generation)return;
      const message=e?.message||"Connection failed. Please retry.";
      await stop("Connection failed");showError(message);
    }
  }
  start.addEventListener("click",startConversation);
  $(".iva-end").addEventListener("click",()=>stop("Session ended"));
  $(".iva-audio-retry").addEventListener("click",async()=>{try{await room?.startAudio()}catch{}});
  mic.addEventListener("click",async()=>{
    if(!room)return;const next=mic.getAttribute("aria-pressed")!=="true";
    try{await room.localParticipant.setMicrophoneEnabled(next);mic.innerHTML=icon(next?"mic":"muted");mic.setAttribute("aria-pressed",String(next));mic.setAttribute("aria-label",next?"Mute microphone":"Unmute microphone");}
    catch{bubble("Microphone permission is unavailable. Please use text.");}
  });
  sound.addEventListener("click",()=>{soundOn=!soundOn;for(const [track,el] of tracks)if(track.kind==="audio")el.muted=!soundOn;sound.setAttribute("aria-pressed",String(soundOn));sound.setAttribute("aria-label",soundOn?"Mute assistant audio":"Unmute assistant audio");sound.innerHTML=icon(soundOn?"sound":"silent")});
  form.addEventListener("submit",async e=>{e.preventDefault();if(!room)return;const input=form.querySelector("input"),value=input.value.trim();if(!value)return;const send=form.querySelector("button");send.disabled=true;try{await room.localParticipant.sendText(value,{topic:"lk.chat"});bubble(value,"user");input.value=""}catch{bubble("Message was not delivered. Please retry.");}finally{send.disabled=false;input.focus()}});
})();
