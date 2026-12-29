// Prints one sheet at a time, or the whole pack, from exercise-sheets.html.
for (const button of document.querySelectorAll('[data-print]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const sheet = document.getElementById(button.dataset.print);
    document.querySelectorAll('.print-this').forEach(item => item.classList.remove('print-this'));
    document.body.classList.toggle('print-one', Boolean(sheet));
    if (sheet) sheet.classList.add('print-this');
    window.print();
  });
}
window.addEventListener('afterprint', () => document.body.classList.remove('print-one'));
