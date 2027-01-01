// Cloudflare Pages Function. No API secret is sent to the browser.
const enc = new TextEncoder();
const json = (value, status=200) => new Response(JSON.stringify(value), {
  status, headers: {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}
});
const b64 = value => btoa(String.fromCharCode(...value)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
async function sign(payload, secret) {
  const header = b64(enc.encode(JSON.stringify({alg:"HS256",typ:"JWT"})));
  const body = b64(enc.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return header+"."+body+"."+b64(new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(header+"."+body))));
}
async function sameSecret(a,b) {
  const aa = new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(a)));
  const bb = new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(b)));
  let value=0; for(let i=0;i<aa.length;i++) value|=aa[i]^bb[i]; return value===0;
}
function mode(env) {
  if(env.VOICE_BOT_ENABLED!=="true" || !env.LIVEKIT_URL || !env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET) return "unavailable";
  try {const url=new URL(env.LIVEKIT_URL);if(url.protocol!=="wss:")return "unavailable";}catch(e){return "unavailable";}
  // Fail closed. Require a strong review code or a configured public Turnstile challenge.
  if(env.VOICE_BOT_REVIEW_CODE && env.VOICE_BOT_REVIEW_CODE.length>=16) return "review";
  if(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY && env.VOICE_BOT_PUBLIC==="true") return "public";
  return "unavailable";
}
export async function onRequestGet({env}) {
  const current=mode(env);
  return json({mode:current, ...(current==="public"?{siteKey:env.TURNSTILE_SITE_KEY}:{})});
}
export async function onRequestPost({request,env}) {
  const current=mode(env);
  if(current==="unavailable")return json({error:"Live voice service is not configured yet."},503);
  const url=new URL(request.url);
  if(request.headers.get("Origin")!==url.origin)return json({error:"Request origin not allowed."},403);
  if(!request.headers.get("Content-Type")?.startsWith("application/json"))return json({error:"JSON required."},415);
  if(Number(request.headers.get("Content-Length")||0)>4096)return json({error:"Request too large."},413);
  let data;
  try {const raw=await request.text();if(raw.length>4096)return json({error:"Request too large."},413);data=JSON.parse(raw);}catch{return json({error:"Invalid input."},400);}
  if(current==="review") {
    if(typeof data?.accessCode!=="string"||data.accessCode.length>128||!await sameSecret(data.accessCode,env.VOICE_BOT_REVIEW_CODE))return json({error:"Invalid review access code."},403);
  } else {
    if(typeof data?.turnstileToken!=="string"||data.turnstileToken.length>2048)return json({error:"Please complete the security check."},403);
    const verify=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:data.turnstileToken,remoteip:request.headers.get("CF-Connecting-IP")||undefined})
    });
    const result=await verify.json();
    if(!result.success||result.hostname!==url.hostname||result.action!=="voice")return json({error:"Security check failed. Please retry."},403);
  }
  const now=Math.floor(Date.now()/1000), room="iptel-"+crypto.randomUUID(), identity="visitor-"+crypto.randomUUID();
  const token=await sign({
    iss:env.LIVEKIT_API_KEY, sub:identity, nbf:now-5, exp:now+120,
    video:{room,roomJoin:true,canPublish:true,canPublishSources:["microphone"],canSubscribe:true,canPublishData:true},
    roomConfig:{maxParticipants:3, emptyTimeout:60, departureTimeout:20, agents:[{agentName:"iptel-voice"}]}
  },env.LIVEKIT_API_SECRET);
  return json({serverUrl:env.LIVEKIT_URL,participantToken:token,roomName:room});
}
