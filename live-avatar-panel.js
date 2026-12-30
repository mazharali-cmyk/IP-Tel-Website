(() => {
  const raw = window.IPTelLiveAvatar?.embedUrl?.trim();
  if (!raw) return;
  let url;
  try { url = new URL(raw); } catch (_) { return; }
  if (url.protocol !== 'https:' || url.hostname !== 'embed.liveavatar.com' || !url.pathname.startsWith('/v1/')) return;
  const root = document.querySelector('.ipt-assist');
  if (!root || root.classList.contains("ia-live-mode")) return;
  const panel = root.querySelector('.ia-panel');
  const tabs = root.querySelector('.ia-tabs');
  const chat = root.querySelector('.ia-chat');
  const directory = root.querySelector('.ia-directory');
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'ia-tab';
  tab.textContent = 'Video agent';
  tab.setAttribute('aria-pressed','false');
  tabs.appendChild(tab);
  const video = document.createElement('div');
  video.className = 'ia-video-panel';
  video.hidden = true;
  panel.insertBefore(video, directory);
  function clearVideo() {
    video.replaceChildren();
    video.hidden = true;
    tab.setAttribute('aria-pressed','false');
  }
  tab.addEventListener('click', () => {
    root.querySelectorAll('.ia-tab').forEach(b => b.setAttribute('aria-pressed',String(b === tab)));
    chat.hidden = true;
    directory.hidden = true;
    video.hidden = false;
    if (!video.firstChild) {
      const frame = document.createElement('iframe');
      frame.src = url.href;
      frame.title = 'IP-Tel live video assistant';
      frame.allow = 'microphone';
      video.appendChild(frame);
    }
  });
  root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', clearVideo));
  root.querySelector('.ia-close').addEventListener('click', clearVideo);
  root.addEventListener('keydown', e => { if (e.key === 'Escape') clearVideo(); });
})();
