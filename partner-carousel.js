document.querySelectorAll('.partner-showcase').forEach(section => {
 const carousel = section.querySelector('.partner-carousel');
 const button = section.querySelector('.partner-pause');
 if (!carousel || !button) return;
 button.addEventListener('click', () => {
  const paused = carousel.classList.toggle('is-paused');
  button.textContent = paused ? 'Play' : 'Pause';
  button.setAttribute('aria-label', paused ? 'Play partner logo scrolling' : 'Pause partner logo scrolling');
  button.setAttribute('aria-pressed', String(paused));
 });
});
