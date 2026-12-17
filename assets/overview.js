const market = document.querySelector('.market');
const views = market.querySelectorAll('[data-view]');
const cards = [...market.querySelectorAll('[data-card]')];
const selected = new Set(cards.filter(card => !card.hidden));
const action = market.querySelector('.edit-summary');
const statusLine = market.querySelector('.market-status');
const panel = market.querySelector('.market-body');
const companies = market.querySelector('select');
const reset = document.querySelector('.demo-reset');
const quote = market.querySelector('.market-quote');
const chart = market.querySelector('svg');
const headlines = market.querySelectorAll('[data-card="news"] .market-line');
const figures = market.querySelectorAll('[data-card="financials"] span, [data-card="events"] span');
const northline = {
  name: quote.querySelector('b').textContent,
  price: quote.querySelector('output').textContent,
  move: quote.querySelector('span').textContent,
  news: [...headlines].map(el => el.textContent),
  figures: [...figures].map(el => el.textContent)
};
const harbor = {
  name: 'Harbor Systems',
  price: '84.12',
  move: '−0.53   −0.63%',
  news: ['Harbor Systems opens a testing lab', 'New hardware ships in November', 'Harbor expands its service network'],
  figures: ['$820M', '$92M', '18%', '$0.72', 'Oct 09', 'Nov 21', 'Dec 18']
};
let view = 'summary';
let editing = false;

function render() {
  const company = companies.value === 'harbor' ? harbor : northline;
  quote.querySelector('b').textContent = company.name;
  quote.querySelector('output').textContent = company.price;
  quote.querySelector('span').textContent = company.move;
  quote.querySelector('span').classList.toggle('down', company === harbor);
  chart.style.transform = company === harbor ? 'scaleX(-1)' : '';
  chart.setAttribute('aria-label', company === harbor ? 'Sample share price falling over a month' : 'Sample share price rising over a month');
  headlines.forEach((el, i) => el.textContent = company.news[i]);
  figures.forEach((el, i) => el.textContent = company.figures[i]);
  document.querySelector('#demo-company').textContent = company.name;
  document.querySelector('#demo-view').textContent = view[0].toUpperCase() + view.slice(1);
  document.querySelector('#demo-cards').textContent = cards.filter(card => selected.has(card))
    .map(card => card.querySelector('b').textContent).join(', ') || 'None';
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
companies.addEventListener('change', () => {
  statusLine.textContent = '';
  render();
  panel.scrollTop = 0;
});

reset.hidden = false;
reset.addEventListener('click', () => {
  companies.value = 'northline';
  view = 'summary';
  editing = false;
  selected.clear();
  for (const card of cards) {
    if (['price', 'news'].includes(card.dataset.card)) selected.add(card);
  }
  statusLine.textContent = 'Example reset.';
  render();
  panel.scrollTop = 0;
});
render();
