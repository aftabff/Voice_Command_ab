/* Voice Command Shopping Assistant */

const state = {
  list: load('shoppingList', []),
  history: load('history', []),
  tts: true,
  lang: 'en-IN',
  listening: false,
  catalog: buildCatalog(),
};

const CATEGORIES = {
  dairy: ['milk', 'cheese', 'yogurt', 'butter', 'paneer', 'ghee', 'curd', 'lassi', 'cream', 'almond milk', 'soy milk', 'oat milk'],
  produce: ['apple', 'apples', 'banana', 'bananas', 'orange', 'oranges', 'tomato', 'tomatoes', 'onion', 'onions', 'potato', 'potatoes', 'spinach', 'mango', 'mangoes', 'carrot', 'carrots', 'cucumber', 'cucumbers', 'garlic', 'ginger', 'chillies', 'capsicum', 'lemon', 'lime'],
  bakery: ['bread', 'bun', 'buns', 'biscuit', 'biscuits', 'cookie', 'cookies', 'cake'],
  snacks: ['chips', 'namkeen', 'chocolate', 'popcorn', 'kurkure', 'bhujiya', 'biscuit', 'biscuits'],
  beverages: ['water', 'juice', 'soda', 'cola', 'tea', 'coffee', 'green tea'],
  staples: ['rice', 'wheat', 'flour', 'atta', 'dal', 'lentils', 'sugar', 'salt', 'oil', 'masala', 'spice', 'spices'],
  household: ['soap', 'shampoo', 'toothpaste', 'detergent', 'dishwash', 'tissue', 'paper towel', 'toilet paper'],
};

const SUBSTITUTES = {
  'milk': ['almond milk', 'soy milk', 'oat milk'],
  'butter': ['ghee', 'margarine'],
  'sugar': ['jaggery', 'brown sugar', 'stevia'],
  'bread': ['multigrain bread', 'brown bread'],
};

function monthSeasonal(month) {

  const m = month; // 0-11
  if ([2, 3, 4].includes(m)) return ['mangoes', 'watermelon', 'cucumber'];
  if ([9, 10, 11].includes(m)) return ['oranges', 'carrots', 'spinach'];
  return ['bananas', 'tomatoes', 'onions'];
}

function buildCatalog() {

  const items = [
    { name: 'milk', brand: 'Amul', size: '1L', price: 64, category: 'dairy' },
    { name: 'milk', brand: 'Mother Dairy', size: '1L', price: 62, category: 'dairy' },
    { name: 'almond milk', brand: 'Almond Breeze', size: '1L', price: 299, category: 'dairy' },
    { name: 'bread', brand: 'Britannia', size: '400g', price: 45, category: 'bakery' },
    { name: 'bread', brand: 'Modern', size: '400g', price: 40, category: 'bakery' },
    { name: 'apples', brand: 'Organic Farm', size: '1kg', price: 220, category: 'produce' },
    { name: 'apples', brand: 'Local', size: '1kg', price: 150, category: 'produce' },
    { name: 'bananas', brand: 'Local', size: '1dozen', price: 60, category: 'produce' },
    { name: 'toothpaste', brand: 'Colgate', size: '200g', price: 120, category: 'household' },
    { name: 'toothpaste', brand: 'Pepsodent', size: '200g', price: 110, category: 'household' },
    { name: 'water', brand: 'Bisleri', size: '1L', price: 20, category: 'beverages' },
    { name: 'rice', brand: 'Fortune', size: '5kg', price: 450, category: 'staples' },
    { name: 'atta', brand: 'Aashirvaad', size: '5kg', price: 330, category: 'staples' },
    { name: 'oil', brand: 'Fortune', size: '1L', price: 150, category: 'staples' }
  ];
  return items;
}

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (e) { return fallback; }
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function speak(text) {
  if (!state.tts) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = state.lang;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) { /* ignore */ }
}

function render() {
  // list
  const listEl = document.getElementById('shoppingList');
  if (state.list.length === 0) {
    listEl.innerHTML = `<div class="meta">Your list is empty. Try: “add 2 milk”, “remove bread”.</div>`;
  } else {
    listEl.innerHTML = state.list.map((it, idx) => {
      return `<div class="item">
        <div>
          <div>${escapeHtml(it.name)} <span class="qty">×${it.qty}</span></div>
          <div class="meta">${it.category || 'uncategorized'}</div>
        </div>
        <button class="small" onclick="inc(${idx},1)">+1</button>
        <button class="small" onclick="removeAt(${idx})">Remove</button>
      </div>`;
    }).join('');
  }

  // suggestions
  const month = new Date().getMonth();
  const seasonal = monthSeasonal(month);
  const historyTop = topHistory(6);
  const recos = [...new Set([...seasonal, ...historyTop])];
  const chips = recos.map(item => `<span class="chip" onclick="quickAdd('${escapeAttr(item)}')">+ ${escapeHtml(item)}</span>`);
  document.getElementById('suggestions').innerHTML = chips.join('') || '<div class="meta">No suggestions yet.</div>';

  save('shoppingList', state.list);
  save('history', state.history);
}

function topHistory(n) {
  const counts = {};
  state.history.forEach(x => counts[x] = (counts[x] || 0) + 1);
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
}

function escapeHtml(s) { return s.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
function escapeAttr(s) { return s.replace(/'/g, "&#39;"); }

function categorize(name) {
  const lower = name.toLowerCase();
  for (const [cat, arr] of Object.entries(CATEGORIES)) {
    if (arr.some(x => lower.includes(x))) return cat;
  }
  return null;
}

function addItem(name, qty = 1) {
  name = name.toLowerCase().trim();
  if (!name) return;
  const existing = state.list.find(x => x.name === name);
  if (existing) {
    existing.qty += qty;
  } else {
    state.list.push({ name, qty, category: categorize(name) });
  }
  state.history.push(name);
  render();
}

function removeItem(name) {
  name = name.toLowerCase().trim();
  const idx = state.list.findIndex(x => x.name === name);
  if (idx > -1) { state.list.splice(idx, 1); render(); return true; }
  return false;
}
function removeAt(i) {
  state.list.splice(i, 1); render();
}
function inc(i, delta) {
  state.list[i].qty = Math.max(1, state.list[i].qty + delta);
  render();
}
function quickAdd(item) {
  addItem(item, 1);
  speak(`${item} added.`);
}

function parseNumber(text) {

  const map = { '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9' };
  const normalized = text.replace(/[०-९]/g, d => map[d]);
  const m = normalized.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 1;
}

function intentFrom(text) {
  const t = text.toLowerCase().trim();


  const tNorm = t
    .replace(/\b(jodo| जोड़ो|add karo|daal do)\b/g, 'add')
    .replace(/\b(hatao| हटाओ|remove karo|nikal do)\b/g, 'remove')
    .replace(/\b(dhoondo| ढूंढो|search karo)\b/g, 'find')
    .replace(/\b(kharidna| खरीदना|buy)\b/g, 'add');

  // intents
  if (/\b(find|search|dhoond| ढूंढ|dekho)\b/.test(tNorm)) return { type: 'search' };
  if (/\b(remove|delete|hat(a|ao)| हट)\b/.test(tNorm)) return { type: 'remove' };
  if (/\b(add|buy|need|want|le(n|na)| लेना| चाहिए| chahiye)\b/.test(tNorm)) return { type: 'add' };

  // modify quantity
  if (/\b(increase|decrease|set)\b/.test(tNorm)) return { type: 'modify' };

  // fallback: try to add
  return { type: 'add' };
}

function extractItem(text) {
  // try to pull item & qty
  const qty = parseNumber(text);
  // remove known command words and quantities to get name
  let name = text.toLowerCase()
    .replace(/\b(add|remove|delete|buy|need|want|find|search|set|increase|decrease|under|below|less than|brand|of|ke|ka|ki|chahiye|le aao|mujhe|please)\b/g, ' ')
    .replace(/\d+/g, ' ')
    .replace(/\s+/g, ' ').trim();
  // basic cleanup
  if (!name) name = 'item';
  return { name, qty };
}

function extractFilters(text) {
  const filters = {};
  // price: "under 200", "below 100", "under ₹50", "under 5 dollars"
  const priceMatch = text.match(/\b(under|below|less than)\s*₹?\s*(\d+)/i) || text.match(/\b₹\s*(\d+)\b/);
  if (priceMatch) {
    filters.maxPrice = parseInt(priceMatch[2] || priceMatch[1], 10);
  }
  const brandMatch = text.match(/\bbrand\s+([a-z]+(?:\s+[a-z]+)*)/i);
  if (brandMatch) filters.brand = brandMatch[1].trim();
  return filters;
}

function doSearch(text) {
  const { name } = extractItem(text);
  const filters = extractFilters(text);
  let results = state.catalog.filter(p => p.name.includes(name) || name.includes(p.name));
  if (filters.maxPrice != null) results = results.filter(p => p.price <= filters.maxPrice);
  if (filters.brand) results = results.filter(p => p.brand.toLowerCase().includes(filters.brand.toLowerCase()));

  // render
  const out = document.getElementById('searchResults');
  if (results.length === 0) {
    // substitutes
    const subs = SUBSTITUTES[name] || [];
    if (subs.length) {
      out.innerHTML = `<div class="card"><div>No exact matches. Try substitutes:</div>
        <div class="chips">${subs.map(s => `<span class="chip" onclick="quickAdd('${s}')">+ ${s}</span>`).join('')}</div>
      </div>`;
    } else {
      out.innerHTML = `<div class="card">No results for “${escapeHtml(name)}”.</div>`;
    }
  } else {
    out.innerHTML = results.map(p => `
      <div class="card">
        <div><strong>${escapeHtml(capitalize(p.name))}</strong> • ${escapeHtml(p.brand)}</div>
        <div class="meta">${p.size} • ₹${p.price} • ${p.category}</div>
        <button class="small" onclick="addItem('${escapeAttr(p.name)}',1); speak('${p.name} added');">Add</button>
      </div>
    `).join('');
  }
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// Voice recognition
let recognition = null;
function setupRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { document.getElementById('status').textContent = 'Speech recognition not supported'; return; }
  recognition = new SR();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = state.lang;

  recognition.onstart = () => {
    state.listening = true;
    setStatus('Listening...');
  };
  recognition.onerror = (e) => {
    setStatus('Error: ' + e.error);
  };
  recognition.onend = () => {
    state.listening = false;
    setStatus('Idle');
  };
  recognition.onresult = (event) => {
    let finalTranscript = '';
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        document.getElementById('transcript').textContent = transcript + ' …';
      }
    }
    if (finalTranscript) {
      document.getElementById('transcript').textContent = finalTranscript;
      handleCommand(finalTranscript);
    }
  };
}

function setStatus(s) {
  document.getElementById('status').textContent = s;
}

function handleCommand(text) {
  const intent = intentFrom(text);
  const { name, qty } = extractItem(text);

  if (intent.type === 'add') {
    addItem(name, qty);
    const cat = categorize(name);
    speak(`${qty} ${name} added${cat ? ' to ' + cat : ''}.`);
    maybeSuggestSubstitutes(name);
  } else if (intent.type === 'remove') {
    const ok = removeItem(name);
    speak(ok ? `${name} removed.` : `${name} was not on your list.`);
  } else if (intent.type === 'modify') {
    const existing = state.list.find(x => x.name === name);
    if (existing) {
      existing.qty = qty;
      render();
      speak(`Set ${name} to ${qty}.`);
    } else {
      speak(`${name} not found to modify.`);
    }
  } else if (intent.type === 'search') {
    doSearch(text);
    speak(`Here are results for ${name}.`);
  } else {
    speak(`I did not understand. Try saying add milk or find apples under 200.`);
  }
}

function maybeSuggestSubstitutes(name) {
  const subs = SUBSTITUTES[name];
  if (subs && subs.length) {
    const chips = subs.map(s => `<span class="chip" onclick="quickAdd('${s}')">${s}</span>`).join(' ');
    const box = document.getElementById('searchResults');
    box.innerHTML = `<div class="card"><div>You might also like:</div><div class="chips">${chips}</div></div>`;
  }
}

function attachUI() {
  document.getElementById('micBtn').addEventListener('click', () => {
    if (!recognition) { setupRecognition(); }
    if (!recognition) return;
    if (state.listening) {
      recognition.stop();
    } else {
      recognition.lang = state.lang;
      recognition.start();
    }
  });
  document.getElementById('addManual').addEventListener('click', () => {
    const v = document.getElementById('manualItem').value.trim();
    if (!v) return;
    handleCommand('add ' + v);
    document.getElementById('manualItem').value = '';
  });
  document.getElementById('clearList').addEventListener('click', () => {
    if (confirm('Clear the entire list?')) {
      state.list = [];
      render();
    }
  });
  document.getElementById('lang').addEventListener('change', (e) => {
    state.lang = e.target.value;
    speak(`Language set to ${e.target.options[e.target.selectedIndex].text}`);
    if (recognition) recognition.lang = state.lang;
  });
  document.getElementById('ttsToggle').addEventListener('click', (e) => {
    state.tts = !state.tts;
    e.target.textContent = state.tts ? '🔈 TTS' : '🔇 TTS';
  });
}

window.addEventListener('load', () => {
  attachUI();
  setupRecognition();
  render();
});
