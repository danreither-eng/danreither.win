(() => {
  const clearPrintSelection = () => {
    document.body.classList.remove('prep-print-selected');
    document.querySelectorAll('.prep-print-active').forEach(section => section.classList.remove('prep-print-active'));
  };
  document.querySelectorAll('.prep-print').forEach(button => {
    button.addEventListener('click', () => {
      clearPrintSelection();
      button.closest('.prep-unit').classList.add('prep-print-active');
      document.body.classList.add('prep-print-selected');
      window.print();
    });
  });
  window.addEventListener('afterprint', clearPrintSelection);
})();
