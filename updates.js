(() => {
  const dialog = document.querySelector('.update-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const title = dialog.querySelector('#update-dialog-title');
  const photo = dialog.querySelector('img');
  const close = dialog.querySelector('.update-close');
  document.querySelectorAll('.update-media').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = link.closest('article').querySelector('h3').textContent;
      photo.src = link.href;
      photo.alt = link.querySelector('img').alt;
      dialog.showModal();
      close.focus();
    });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
