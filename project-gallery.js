
const tiles = Array.from(document.querySelectorAll('.project-tile'));
const dialog = document.querySelector('.project-dialog');
if (dialog && typeof dialog.showModal === 'function') {
 let current = 0;
 const show = index => {
  current = (index + tiles.length) % tiles.length;
  const tile = tiles[current];
  const image = dialog.querySelector('.project-preview');
  image.src = tile.href;
  image.alt = tile.dataset.projectTitle;
  dialog.querySelector('.project-dialog-title').textContent = tile.dataset.projectTitle;
 };
 tiles.forEach((tile,index) => tile.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  show(index);
  dialog.showModal();
 }));
 dialog.querySelector('.project-close').addEventListener('click', () => dialog.close());
 dialog.querySelector('.project-prev').addEventListener('click', () => show(current - 1));
 dialog.querySelector('.project-next').addEventListener('click', () => show(current + 1));
 dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
 });
 dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
