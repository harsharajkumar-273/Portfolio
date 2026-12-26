const email = document.querySelector('#contact .mail');
const copyEmail = document.querySelector('#copy-email');
const feedback = document.querySelector('#copy-status');
let reset;
copyEmail.addEventListener('click', async () => {
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    feedback.textContent = 'Copied!';
    copyEmail.classList.add('done');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = 'Copy manually';
  }
  reset = setTimeout(() => {
    copyEmail.classList.remove('done');
    feedback.textContent = 'Copy email';
  }, 2600);
});
