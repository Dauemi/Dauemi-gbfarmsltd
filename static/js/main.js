// Main JavaScript for Gb FARM LTD dashboard
document.addEventListener('DOMContentLoaded', function () {
  initNavigation();
  initChat();
  refreshDashboard();
  setInterval(refreshDashboard, 5000);
});

function initNavigation() {
  const links = document.querySelectorAll('nav a');
  links.forEach(link => {
    link.addEventListener('click', () => {
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

function refreshDashboard() {
  fetchMarketData();
  fetch('/api/peppers').then(r => r.json()).then(renderPeppers).catch(err => console.error(err));
  fetch('/api/fertilizers').then(r => r.json()).then(renderFertilizers).catch(err => console.error(err));
  fetch('/api/news').then(r => r.json()).then(renderNews).catch(err => console.error(err));
}

function fetchMarketData() {
  fetch('/api/market')
    .then(r => r.json())
    .then(renderMarket)
    .catch(err => console.error('Market data failed:', err));
}

function renderMarket(payload) {
  const tickerRow = document.getElementById('market-ticker');
  const marketCards = document.getElementById('market-cards');
  const updatedLabel = document.getElementById('market-updated');
  if (!tickerRow || !marketCards) return;
  tickerRow.innerHTML = '';
  marketCards.innerHTML = '';

  if (!payload || !payload.tickers) {
    tickerRow.innerHTML = '<div class="ticker-card">Market data unavailable</div>';
    return;
  }

  payload.tickers.slice(0, 8).forEach(ticker => {
    tickerRow.innerHTML += `
      <div class="ticker-card pulse-animate">
        <div class="ticker-header">
          <div class="ticker-symbol">${ticker.symbol}</div>
          <div class="ticker-category">${ticker.category}</div>
        </div>
        <div class="ticker-price">${formatPrice(ticker.price, ticker.category)}</div>
        <div class="ticker-change ${ticker.change >= 0 ? 'ticker-positive' : 'ticker-negative'}">
          ${ticker.change >= 0 ? '▲' : '▼'} ${Math.abs(ticker.change).toLocaleString()} (${ticker.percent_change}%)
        </div>
      </div>
    `;
  });

  payload.tickers.slice(0, 6).forEach(item => {
    marketCards.innerHTML += `
      <div class="market-item pulse-animate">
        <div>
          <strong>${item.name}</strong>
          <small>${item.symbol} · ${item.unit}</small>
        </div>
        <div class="price">${formatPrice(item.price, item.category)}</div>
        <div class="chip ${item.category === 'Fertilizer' ? 'chip-fertilizer' : 'chip-commodity'}">${item.category}</div>
      </div>
    `;
  });

  renderMapOverlay(payload);

  if (updatedLabel) {
    updatedLabel.textContent = `Updated ${new Date(payload.last_updated).toLocaleTimeString()}`;
  }
}

function formatPrice(value, category) {
  if (category === 'Fertilizer') {
    return `₦${value.toLocaleString()}`;
  }
  return `₦${value.toLocaleString()}`;
}

function renderPeppers(payload) {
  const container = document.getElementById('peppers-list');
  if(!container) return;
  container.innerHTML = '';
  if(!payload || !payload.peppers) {
    container.textContent = 'No pepper data available.';
    return;
  }
  payload.peppers.forEach(p => {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `
      <strong>${p.name}</strong>
      <p>${p.description}</p>
      <small>Varieties: ${p.varieties.join(', ')}</small>
    `;
    container.appendChild(el);
  });
}

function renderFertilizers(payload) {
  const list = document.getElementById('fertilizers-list');
  if(!list) return;
  list.innerHTML = '';
  if(!payload) {
    list.textContent = 'No fertilizer data available.';
    return;
  }

  (payload.products || []).forEach(p => {
    const el = document.createElement('div');
    el.className = 'market-item';
    el.innerHTML = `
      <div>
        <strong>${p.name}</strong>
        <small>${p.unit}</small>
      </div>
      <div class="price">₦${p.price.toLocaleString()}</div>
      <div class="chip chip-fertilizer">Fertilizer</div>
    `;
    list.appendChild(el);
  });
}

function initChat() {
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  if (!form || !input) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    appendMessage(question, 'user');
    input.value = '';
    setTimeout(() => respondToChat(question), 400);
  });
}

function appendMessage(text, role) {
  const log = document.getElementById('chat-log');
  if (!log) return;
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${role}`;
  bubble.textContent = text;
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
}

function respondToChat(question) {
  const normalized = question.toLowerCase();
  let response = 'I am here to help. Ask about fertilizer prices, pepper types, or market trends.';

  if (normalized.includes('uva') || normalized.includes('fertilizer') || normalized.includes('urea') || normalized.includes('npk')) {
    response = 'Current fertilizer prices are shown on the dashboard. NPK 20-10-10 is ₦25,000, Urea is ₦22,000, and Ammonium Sulfate is ₦21,000 per 50kg bag.';
  } else if (normalized.includes('pepper') || normalized.includes('bell') || normalized.includes('scotch') || normalized.includes('habanero')) {
    response = 'Pepper categories include Bell Pepper, Scotch Bonnet, and Habanero. Bell Pepper is sweeter and milder, while Scotch Bonnet and Habanero are hotter and premium for spicy markets.';
  } else if (normalized.includes('market') || normalized.includes('trend') || normalized.includes('price')) {
    response = 'The market dashboard updates every 5 seconds with live-style tickers for agro commodities. Watch the top movers for the most active fertilizer and pepper prices.';
  } else if (normalized.includes('weather')) {
    response = 'Weather data is available through the Bayelsa widget above. For API weather, configure OPENWEATHER_API_KEY in your environment.';
  }

  appendMessage(response, 'assistant');
}

function renderMapOverlay(payload) {
  const summary = document.getElementById('map-market-summary');
  if (!summary) return;
  summary.innerHTML = '';
  if (!payload || !payload.tickers) {
    summary.innerHTML = '<div class="map-ticker-card">Live highlights unavailable.</div>';
    return;
  }

  payload.tickers.slice(0, 3).forEach(ticker => {
    summary.innerHTML += `
      <div class="map-ticker-card pulse-animate">
        <strong>${ticker.name}</strong>
        <small>${ticker.symbol} · ${ticker.category}</small>
        <p>${formatPrice(ticker.price, ticker.category)} <span class="${ticker.change >= 0 ? 'ticker-positive' : 'ticker-negative'}">${ticker.change >= 0 ? '▲' : '▼'} ${Math.abs(ticker.change).toLocaleString()} (${ticker.percent_change}%)</span></p>
      </div>
    `;
  });
}

function renderNews(payload) {
  const ul = document.getElementById('news-list');
  if (!ul) return;
  ul.innerHTML = '';
  if (!payload || !payload.news) {
    ul.innerHTML = '<li>No news available right now.</li>';
    return;
  }
  payload.news.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="${item.link}" target="_blank" rel="noopener">${item.title}</a><br><small>${item.published || ''}</small>`;
    ul.appendChild(li);
  });
}
