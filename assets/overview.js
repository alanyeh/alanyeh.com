const market = document.querySelector('.market');
const views = market.querySelectorAll('[data-view]');
const cards = [...market.querySelectorAll('[data-card]')];
const selected = new Set(cards.filter(card => !card.hidden));
const action = market.querySelector('.edit-summary');
const statusLine = market.querySelector('.market-status');
const panel = market.querySelector('.market-body');
let view = 'summary';
let editing = false;

function render() {
  market.classList.toggle('detail-view', view !== 'summary');
  for (const button of views) button.setAttribute('aria-pressed', button.dataset.view === view);
  action.hidden = view !== 'summary';
  action.textContent = editing ? 'Done' : 'Edit summary';
  for (const card of cards) {
    card.hidden = view === 'summary' ? !editing && !selected.has(card) : card.dataset.card !== view;
    const toggle = card.querySelector('button');
    toggle.hidden = !editing;
    toggle.setAttribute('aria-pressed', selected.has(card));
    toggle.textContent = selected.has(card) ? '− Remove' : '+ Add';
    toggle.setAttribute('aria-label', toggle.textContent.slice(2) + ' ' + card.querySelector('b').textContent);
  }
  market.querySelector('.market-empty').hidden = view !== 'summary' || editing || selected.size > 0;
}

for (const card of cards) {
  const toggle = document.createElement('button');
  toggle.className = 'toggle-card';
  toggle.addEventListener('click', () => {
    if (selected.has(card)) selected.delete(card);
    else selected.add(card);
    statusLine.textContent = card.querySelector('b').textContent +
      (selected.has(card) ? ' added to Summary.' : ' removed from Summary.');
    render();
  });
  card.append(toggle);
}
for (const button of views) {
  button.addEventListener('click', () => {
    view = button.dataset.view;
    editing = false;
    statusLine.textContent = '';
    render();
    panel.scrollTop = 0;
  });
}
action.addEventListener('click', () => {
  editing = !editing;
  statusLine.textContent = editing ? '' : 'Summary updated.';
  render();
  panel.scrollTop = 0;
});
render();
