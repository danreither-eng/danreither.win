(() => {
  const clearPrintSelection = () => {
    document.body.classList.remove('prep-print-selected');
    document.querySelectorAll('.prep-print-active').forEach(section => section.classList.remove('prep-print-active'));
  };
  document.querySelectorAll('.prep-print').forEach(button => {
    if (button.id === 'prep-print-all') return;
    button.addEventListener('click', () => {
      clearPrintSelection();
      button.closest('.prep-unit').classList.add('prep-print-active');
      document.body.classList.add('prep-print-selected');
      window.print();
    });
  });
  document.getElementById('prep-print-all').addEventListener('click', () => {
    clearPrintSelection();
    window.print();
  });
  window.addEventListener('afterprint', clearPrintSelection);
})();
