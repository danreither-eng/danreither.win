'use strict';

const readinessForm = document.getElementById('readiness-form');
const readinessResult = document.getElementById('readiness-result');

readinessForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const checks = Array.from(readinessForm.querySelectorAll('input[type="checkbox"]'));
  const completed = checks.filter((check) => check.checked).length;
  const missing = checks.filter((check) => !check.checked);
  readinessResult.replaceChildren();
  const heading = document.createElement('h3');
  heading.textContent = `${completed} of ${checks.length} protections checked`;
  readinessResult.appendChild(heading);
  const message = document.createElement('p');
  message.textContent = missing.length
    ? 'Start with these unchecked items, in the order shown. An unchecked item can also mean you are not sure yet.'
    : 'You checked every item. Keep reviewing these protections; this checklist cannot guarantee security.';
  readinessResult.appendChild(message);
  if (missing.length) {
    const list = document.createElement('ol');
    missing.slice(0, 5).forEach((check) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${check.dataset.link}`;
      link.textContent = check.parentElement.textContent.trim();
      item.appendChild(link);
      list.appendChild(item);
    });
    readinessResult.appendChild(list);
  }
  readinessResult.hidden = false;
});

readinessForm.addEventListener('reset', () => {
  readinessResult.hidden = true;
  readinessResult.replaceChildren();
});

document.getElementById('print-checklist').addEventListener('click', () => window.print());
