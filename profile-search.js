// Standalone notes send search to the portfolio's shared search panel.
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k' && !event.repeat && !event.isComposing) {
    const search = document.querySelector('[data-portfolio-search]');
    if (search) { event.preventDefault(); location.assign(search.href); }
  }
});
