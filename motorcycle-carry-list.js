(() => {
  const credits = document.querySelector('.carry-credits');
  let openedForPrint = false;
  const clear = () => {
    document.body.classList.remove('carry-print-checklist');
    if (openedForPrint) credits.open = false;
    openedForPrint = false;
  };
  // Photo credits stay folded on screen but must appear on the printed guide.
  window.addEventListener('beforeprint', () => {
    if (credits && !credits.open) { credits.open = true; openedForPrint = true; }
  });
  document.querySelectorAll('[data-carry-print]').forEach(button => {
    button.addEventListener('click', () => {
      document.body.classList.toggle('carry-print-checklist', button.dataset.carryPrint === 'checklist');
      window.print();
    });
  });
  window.addEventListener('afterprint', clear);
})();
