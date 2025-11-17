// minimal JS: toggle sidebar on mobile and example fetch helper
// Shared header injection and minimal JS: toggle sidebar on mobile and example fetch helper

function injectCommonHeader() {
  document.querySelectorAll('#common-header').forEach(container => {
    const title = container.dataset.title || document.title || '';
    container.innerHTML = `
      <header class="topbar">
        <button class="menu-btn" aria-label="Toggle menu">☰</button>
        <h1 class="page-title">${title}</h1>
        <div class="spacer"></div>
        <div id="userArea" class="user"></div>
      </header>
    `;

    // attach toggle
    const btn = container.querySelector('.menu-btn');
    btn.addEventListener('click', () => {
      const sb = document.querySelector('.sidebar');
      if (sb) sb.classList.toggle('open');
    });
    // render user area (local auth)
    renderUserArea();
  });
}

// Run injection on DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectCommonHeader);
} else {
  injectCommonHeader();
}
// Also render user area on pages without #common-header (e.g., index.html)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderUserArea);
} else {
  renderUserArea();
}

// Example fetch helper (uncomment to use and set your backend URL)
const API_BASE = 'http://localhost:8000'; // change if needed (not required for local auth)
// Local fallback demo products (used when API /api/products is unreachable)
const FALLBACK_PRODUCTS = [
  { id: 1, name: 'Bluetooth Headphones', sku: 'SKU-001', price: 49.99, stock: 150 },
  { id: 2, name: 'Wireless Mouse', sku: 'SKU-002', price: 19.99, stock: 34 },
  { id: 3, name: 'USB-C Charger', sku: 'SKU-003', price: 12.00, stock: 5 }
];
async function fetchProducts(){
  try{
    const res = await fetch(`${API_BASE}/api/products`);
    if(!res.ok) throw new Error('Network error');
    const data = await res.json();
    console.log('products', data);
    // TODO: render data into table
  }catch(err){
    console.error(err);
  }
}
// fetchProducts(); // enable to call backend

// ---------- Orders modal & form handling ----------
function createItemRow(productList, selectedProduct) {
  const row = document.createElement('div');
  row.className = 'item-row';
  // build options
  const options = productList.map(p => `<option value="${p.id}" data-price="${p.price}">${p.name} (${p.sku})</option>`).join('');
  const selectedId = selectedProduct ? selectedProduct.id : '';
  const selectedPrice = selectedProduct ? selectedProduct.price : '';
  const qtyDefault = selectedProduct ? (selectedProduct.default_quantity || 1) : '';
  row.innerHTML = `
    <select name="product_id" class="item-product">
      <option value="">Select product</option>
      ${options}
    </select>
    <input name="quantity" type="number" min="1" placeholder="Qty" class="item-qty" />
    <input name="unit_price" type="number" step="0.01" placeholder="Unit price" class="item-price" />
    <button type="button" class="btn remove-item">Remove</button>
  `;
  // if a product was passed, prefill select and price/qty
  if (selectedProduct) {
    const selectEl = row.querySelector('.item-product');
    selectEl.value = String(selectedId);
    const priceInput = row.querySelector('.item-price');
    const qtyInput = row.querySelector('.item-qty');
    if (selectedPrice !== undefined && selectedPrice !== null) priceInput.value = String(selectedPrice);
    if (qtyDefault) qtyInput.value = String(qtyDefault);
  }
  // attach remove handler
  row.querySelector('.remove-item').addEventListener('click', () => row.remove());
  // when product changes, set unit price
  row.querySelector('.item-product').addEventListener('change', function () {
    const opt = this.selectedOptions[0];
    const priceInput = row.querySelector('.item-price');
    if (opt && opt.dataset.price) priceInput.value = opt.dataset.price;
  });
  return row;
}

async function openOrderModal(selectedProductParam) {
  const modal = document.getElementById('orderModal');
  const backdrop = document.getElementById('orderBackdrop');
  const itemsContainer = document.getElementById('orderItems');
  const statusEl = document.getElementById('orderModalStatus');
  // fetch products to populate select
  let products = [];
  try {
    products = await getAvailableProducts();
  } catch (e) {
    console.warn('Could not load products', e);
  }
  // determine selected product (if passed from caller)
  let selectedProduct = undefined;
  if (selectedProductParam) {
    // if passed as a DOM element dataset, accept object shapes
    selectedProduct = selectedProductParam;
  }
  // fallback to demo products if API did not return any
  if (!products || products.length === 0) {
    products = FALLBACK_PRODUCTS.slice();
    if (statusEl) { statusEl.style.display = 'block'; statusEl.textContent = 'Using local demo products (API unreachable).'; }
  } else {
    if (statusEl) { statusEl.style.display = 'none'; statusEl.textContent = ''; }
  }

  // clear existing
  itemsContainer.innerHTML = '';
  // start with one row; if selectedProduct present, prefill it
  itemsContainer.appendChild(createItemRow(products, selectedProduct));

  // populate quick-add select if present
  const quick = document.getElementById('quickAddSelect');
  if (quick) {
    // clear options except placeholder
    quick.innerHTML = '<option value="">-- Select product to add --</option>' + products.map(p => `\n      <option value="${p.id}" data-price="${p.price}" data-stock="${p.stock || 0}">${p.name} (${p.sku}) - $${p.price}${typeof p.stock !== 'undefined' ? ' — ' + p.stock + ' in stock' : ''}</option>`).join('');
  }

  modal.style.display = 'flex';
  backdrop.style.display = 'block';
  modal.setAttribute('aria-hidden', 'false');
  backdrop.setAttribute('aria-hidden', 'false');
  // ensure selects reflect merged product list
  try { const prods = await getAvailableProducts(); updateItemProductOptions(prods); populateQuickAdd(prods); } catch(e){}
}

function closeOrderModal() {
  const modal = document.getElementById('orderModal');
  const backdrop = document.getElementById('orderBackdrop');
  modal.style.display = 'none';
  backdrop.style.display = 'none';
  modal.setAttribute('aria-hidden', 'true');
  backdrop.setAttribute('aria-hidden', 'true');
  const statusEl = document.getElementById('orderModalStatus');
  if (statusEl) { statusEl.style.display = 'none'; statusEl.textContent = ''; }
}
function initUI() {
  const openBtn = document.getElementById('openOrderModal');
  if (openBtn) openBtn.addEventListener('click', openOrderModal);
  const closeBtn = document.getElementById('closeOrderModal');
  if (closeBtn) closeBtn.addEventListener('click', closeOrderModal);
  const backdrop = document.getElementById('orderBackdrop');
  if (backdrop) backdrop.addEventListener('click', closeOrderModal);

  const addItemBtn = document.getElementById('addItemBtn');
  if (addItemBtn) addItemBtn.addEventListener('click', async () => {
    // try refetch products (non-blocking)
    let products = [];
    try { const res = await fetch(`${API_BASE}/api/products`); products = await res.json(); } catch (e) { console.warn(e); }
    const itemsContainer = document.getElementById('orderItems');
    itemsContainer.appendChild(createItemRow(products));
  });

  // quick add handler (add selected product as a row)
  const quickAddBtn = document.getElementById('quickAddBtn');
  if (quickAddBtn) quickAddBtn.addEventListener('click', () => {
    const quick = document.getElementById('quickAddSelect');
    if (!quick) return;
    const val = quick.value;
    if (!val) { showToast('Select a product to add.', 'info'); return; }
    // find product in current options
    const opt = quick.selectedOptions[0];
    const prod = {
      id: parseInt(val, 10),
      name: opt ? opt.text.split(' - ')[0] : '',
      sku: (opt && opt.text) ? opt.text.match(/\(([^)]+)\)/)?.[1] || '' : '',
      price: opt && opt.dataset && opt.dataset.price ? parseFloat(opt.dataset.price) : undefined,
      stock: opt && opt.dataset && opt.dataset.stock ? parseInt(opt.dataset.stock, 10) : undefined
    };
    const itemsContainer = document.getElementById('orderItems');
    itemsContainer.appendChild(createItemRow(Array.from((document.querySelectorAll('#quickAddSelect option') || [])).slice(1).map(o=>({ id: parseInt(o.value,10), name: o.text, sku:'', price: o.dataset.price })), prod));
  });

  // Attach handlers for "Add to Order" buttons on product lists
  document.querySelectorAll('.add-to-order').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const b = e.currentTarget;
      const id = b.dataset.id;
      const name = b.dataset.name;
      const sku = b.dataset.sku;
      const price = b.dataset.price;
      const stock = b.dataset.stock;
      const prod = { id: id ? parseInt(id, 10) : undefined, name, sku, price: price ? parseFloat(price) : undefined, stock: stock ? parseInt(stock, 10) : undefined, default_quantity: 1 };
      openOrderModal(prod);
    });
  });

  const cancelBtn = document.getElementById('cancelOrderBtn');
  if (cancelBtn) cancelBtn.addEventListener('click', (e) => { e.preventDefault(); closeOrderModal(); });

  const form = document.getElementById('orderForm');
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // collect data
    const formData = new FormData(form);
    const customer_name = formData.get('customer_name') || '';
    const customer_email = formData.get('customer_email') || '';
    const itemsContainer = document.getElementById('orderItems');
    const rows = Array.from(itemsContainer.querySelectorAll('.item-row'));
    const items = [];
    for (const r of rows) {
      const productId = r.querySelector('.item-product').value;
      const qty = r.querySelector('.item-qty').value;
      const price = r.querySelector('.item-price').value;
      if (!productId || !qty || !price) continue;
      items.push({ product_id: parseInt(productId, 10), quantity: parseInt(qty, 10), unit_price: parseFloat(price) });
    }
    if (items.length === 0) { showToast('Add at least one valid item.', 'info'); return; }

    const payload = { customer_name, customer_email, items };

    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${API_BASE}/api/orders`, { method: 'POST', headers, body: JSON.stringify(payload) });
      if (res.status === 401 || res.status === 403) {
        // not authenticated - prompt login then return so user can retry
        showToast('You must be logged in to create an order.', 'info');
        showLoginModal();
        return;
      }
      if (!res.ok) {
        const text = await res.text();
        // allow saving locally if server returns an error (temporary offline/local save)
        if (!navigator.onLine || res.status >= 500) {
          saveOrderLocally(payload);
          closeOrderModal();
          showToast('Server unavailable — order saved locally.', 'info');
          renderLocalOrders();
          refreshDashboard();
          return;
        }
        showToast('Error creating order: ' + text, 'error');
        return;
      }
      const data = await res.json();
      // success: close modal and optionally refresh orders list
      closeOrderModal();
      showToast('Order created: ' + data.order_number, 'success');
      // TODO: refresh orders table (simple approach: reload page)
      location.reload();
    } catch (err) {
      console.error('Failed to create order', err);
      // network or fetch error — save locally as a temporary fallback
      saveOrderLocally(payload);
      closeOrderModal();
      showToast('Failed to reach server — order saved locally for now.', 'info');
      renderLocalOrders();
      refreshDashboard();
    }
  });
}

// initialize immediately if DOM already loaded, otherwise wait
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initUI);
} else {
  initUI();
}

// --- Local orders fallback utilities (for offline / dev testing) ---
function saveOrderLocally(payload) {
  try {
    const existing = JSON.parse(localStorage.getItem('local_orders') || '[]');
    const total = payload.items.reduce((s, it) => s + (it.unit_price * it.quantity), 0);
    const localOrder = {
      id: `local-${Date.now()}`,
      order_number: `LOCAL-${Date.now()}`,
      customer_name: payload.customer_name || 'Guest',
      customer_email: payload.customer_email || '',
      created_at: new Date().toISOString(),
      status: 'pending',
      total_amount: total,
      items: payload.items,
    };
    existing.unshift(localOrder);
    localStorage.setItem('local_orders', JSON.stringify(existing));
    return localOrder;
  } catch (e) {
    console.error('Failed to save local order', e);
    return null;
  }
}

function renderLocalOrders() {
  try {
    const table = document.getElementById('ordersTable');
    if (!table) return;
    const tbody = table.querySelector('tbody');
    if (!tbody) return;
    const existing = JSON.parse(localStorage.getItem('local_orders') || '[]');
    // remove previously injected local rows (class local-order)
    Array.from(tbody.querySelectorAll('tr.local-order')).forEach(r => r.remove());
    // prepend local orders
    for (const o of existing) {
      const tr = document.createElement('tr');
      tr.className = 'local-order';
      tr.innerHTML = `<td>${o.order_number}</td><td>${o.customer_name}</td><td>${o.created_at.split('T')[0]}</td><td>$${o.total_amount.toFixed(2)}</td><td><span class="badge pending">${o.status}</span></td>`;
      tbody.insertBefore(tr, tbody.firstChild);
    }
  } catch (e) {
    console.error('renderLocalOrders failed', e);
  }
}

// render any existing local orders at startup
document.addEventListener('DOMContentLoaded', renderLocalOrders);

// Dashboard refresh: update counts on the dashboard (if present)
async function refreshDashboard() {
  try {
    // products: merged backend + local
    const products = await getAvailableProducts();
    const totalProducts = products.length;
    const lowStockThreshold = 10;
    const lowStock = products.filter(p => (typeof p.stock === 'number' ? p.stock : parseInt(p.stock || 0, 10)) <= lowStockThreshold).length;

    // orders: backend orders + local orders
    let backendOrders = [];
    try {
      const res = await fetch(`${API_BASE}/api/orders`);
      if (res.ok) backendOrders = await res.json();
    } catch (e) { /* ignore */ }
    const localOrders = JSON.parse(localStorage.getItem('local_orders') || '[]');
    const allOrders = (Array.isArray(backendOrders) ? backendOrders : []).concat(localOrders || []);

    const pendingOrders = allOrders.filter(o => (o.status || '').toString().toLowerCase() === 'pending').length;

    // revenue: sum total_amount if present, otherwise sum items
    const revenueSum = allOrders.reduce((acc, o) => {
      if (typeof o.total_amount === 'number') return acc + o.total_amount;
      if (o.items && Array.isArray(o.items)) return acc + o.items.reduce((s, it) => s + ((it.unit_price || 0) * (it.quantity || 0)), 0);
      return acc;
    }, 0);

    const totalRevenue = revenueSum;
    // estimated profit (until cost data is available): assume 30% margin
    const assumedMargin = 0.30;
    const estimatedProfit = totalRevenue * assumedMargin;

    function updateStatEl(id, newText) {
      const el = document.getElementById(id);
      if (!el) return;
      const old = el.textContent || '';
      if (old !== newText) {
        el.textContent = newText;
        // animate change
        el.classList.remove('stat-animate');
        // force reflow
        void el.offsetWidth;
        el.classList.add('stat-animate');
      }
    }

    updateStatEl('totalProductsStat', String(totalProducts));
    updateStatEl('lowStockStat', String(lowStock));
    updateStatEl('pendingOrdersStat', String(pendingOrders));
    updateStatEl('totalRevenueStat', '$' + totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    updateStatEl('estimatedProfitStat', '$' + estimatedProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  } catch (e) {
    console.warn('refreshDashboard failed', e);
  }
}

// refresh dashboard on load if dashboard is present
document.addEventListener('DOMContentLoaded', refreshDashboard);

// Render recent orders list on dashboard
async function renderRecentOrdersList(limit = 6) {
  try {
    const tbody = document.getElementById('recentOrdersBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    // gather orders from backend and local
    let backend = [];
    try {
      const res = await fetch(`${API_BASE}/api/orders`);
      if (res.ok) backend = await res.json();
    } catch (e) { /* ignore backend failures */ }
    const local = JSON.parse(localStorage.getItem('local_orders') || '[]');
    const all = (Array.isArray(backend) ? backend : []).concat(local || []);

    // normalize date and total for sorting
    const normalized = all.map(o => {
      const created = o.created_at || o.createdAt || o.date || null;
      let when = created ? Date.parse(created) : NaN;
      if (Number.isNaN(when)) when = 0;
      const total = typeof o.total_amount === 'number' ? o.total_amount : (Array.isArray(o.items) ? o.items.reduce((s, it) => s + ((it.unit_price || 0) * (it.quantity || 0)), 0) : 0);
      return { ...o, _ts: when, _total: total };
    });

    normalized.sort((a, b) => (b._ts || 0) - (a._ts || 0));
    const top = normalized.slice(0, limit);

    for (const o of top) {
      const tr = document.createElement('tr');
      const dateStr = o.created_at ? String(o.created_at).split('T')[0] : '';
      const status = (o.status || 'pending').toString().toLowerCase();
      const badgeClass = status.includes('confirm') ? 'confirmed' : status.includes('ship') ? 'shipped' : 'pending';
      tr.innerHTML = `<td>${o.order_number || o.id || ''}</td>
                      <td>${o.customer_name || 'Guest'}</td>
                      <td>${dateStr}</td>
                      <td>$${(o._total || 0).toFixed(2)}</td>
                      <td><span class="badge ${badgeClass}">${status}</span></td>`;
      tbody.appendChild(tr);
    }
  } catch (e) {
    console.warn('renderRecentOrdersList failed', e);
  }
}

document.addEventListener('DOMContentLoaded', () => renderRecentOrdersList(6));

// Sync local data to backend
async function syncLocalData() {
  try {
    showToast('Starting sync...', 'info');
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    // sync products
    let localProducts = JSON.parse(localStorage.getItem('local_products') || '[]');
    if (localProducts.length > 0) {
      for (const p of [...localProducts]) {
        try {
          const payload = { name: p.name, sku: p.sku, price: parseFloat(p.price || 0), stock: parseInt(p.stock || 0, 10) };
          const res = await fetch(`${API_BASE}/api/products`, { method: 'POST', headers, body: JSON.stringify(payload) });
          if (res.ok) {
            // remove from localProducts
            localProducts = localProducts.filter(lp => lp.id !== p.id);
            localStorage.setItem('local_products', JSON.stringify(localProducts));
            showToast(`Product synced: ${p.name}`, 'success');
            renderLocalProducts();
            refreshProductLists();
            refreshDashboard();
          } else {
            const txt = await res.text();
            showToast(`Product sync failed: ${p.name} — ${txt}`, 'error');
          }
        } catch (err) {
          console.warn('product sync error', err);
          showToast(`Product sync error: ${p.name}`, 'error');
        }
      }
    }

    // sync orders
    let localOrders = JSON.parse(localStorage.getItem('local_orders') || '[]');
    if (localOrders.length > 0) {
      for (const o of [...localOrders]) {
        try {
          // try POSTing order as-is
          const payload = { customer_name: o.customer_name, customer_email: o.customer_email, items: o.items };
          const res = await fetch(`${API_BASE}/api/orders`, { method: 'POST', headers, body: JSON.stringify(payload) });
          if (res.ok) {
            localOrders = localOrders.filter(lo => lo.id !== o.id);
            localStorage.setItem('local_orders', JSON.stringify(localOrders));
            showToast(`Order synced: ${o.order_number || o.id}`, 'success');
            renderLocalOrders();
            refreshDashboard();
          } else {
            const txt = await res.text();
            showToast(`Order sync failed: ${o.order_number || o.id} — ${txt}`, 'error');
          }
        } catch (err) {
          console.warn('order sync error', err);
          showToast(`Order sync error: ${o.order_number || o.id}`, 'error');
        }
      }
    }

    showToast('Sync complete.', 'success');
  } catch (e) {
    console.error('syncLocalData failed', e);
    showToast('Sync failed.', 'error');
  }
}

// wire sync button if present
document.addEventListener('DOMContentLoaded', () => {
  const syncBtn = document.getElementById('syncLocalBtn');
  if (syncBtn) syncBtn.addEventListener('click', async () => {
    syncBtn.disabled = true;
    await syncLocalData();
    syncBtn.disabled = false;
  });
});

// Toast helper
function ensureToastContainer() {
  let c = document.querySelector('.toast-container');
  if (!c) {
    c = document.createElement('div');
    c.className = 'toast-container';
    document.body.appendChild(c);
  }
  return c;
}

function showToast(message, type='info', timeout=3000) {
  try {
    const c = ensureToastContainer();
    const t = document.createElement('div');
    t.className = 'toast ' + (type || 'info');
    t.textContent = message;
    c.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(6px)'; }, timeout - 300);
    setTimeout(() => t.remove(), timeout);
  } catch (e) { console.warn('toast failed', e); }
}

// --- Local products fallback utilities (for offline / dev testing) ---
function saveProductLocally(payload) {
  try {
    const existing = JSON.parse(localStorage.getItem('local_products') || '[]');
    const localProduct = {
      id: `local-${Date.now()}`,
      sku: payload.sku || `LOCAL-${Date.now()}`,
      name: payload.name || 'Unnamed product',
      price: typeof payload.price === 'number' ? payload.price : parseFloat(payload.price || 0),
      stock: typeof payload.stock === 'number' ? payload.stock : parseInt(payload.stock || 0, 10),
      created_at: new Date().toISOString(),
    };
    existing.unshift(localProduct);
    localStorage.setItem('local_products', JSON.stringify(existing));
    return localProduct;
  } catch (e) {
    console.error('Failed to save local product', e);
    return null;
  }
}

// Fetch backend products and merge with local products (local overrides if SKU collision)
async function getAvailableProducts() {
  let backend = [];
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    if (res.ok) backend = await res.json();
  } catch (e) {
    console.warn('Could not fetch backend products', e);
  }
  const local = JSON.parse(localStorage.getItem('local_products') || '[]');
  // Normalize ids: ensure local ids are strings (they are 'local-...')
  // Merge: prefer backend products for numeric ids, then append local products
  const bySku = {};
  backend.forEach(p => { if (p && p.sku) bySku[p.sku] = p; });
  local.forEach(p => { if (p && p.sku && !bySku[p.sku]) bySku[p.sku] = p; });
  // return array
  return Object.values(bySku);
}

function populateQuickAdd(products) {
  const quick = document.getElementById('quickAddSelect');
  if (!quick) return;
  quick.innerHTML = '<option value="">-- Select product to add --</option>' + products.map(p => `\n    <option value="${p.id}" data-price="${p.price}" data-stock="${p.stock || 0}">${p.name} (${p.sku}) - $${p.price}${typeof p.stock !== 'undefined' ? ' — ' + p.stock + ' in stock' : ''}</option>`).join('');
}

function updateItemProductOptions(products) {
  // update all .item-product selects used inside order modal
  const selects = document.querySelectorAll('.item-product');
  selects.forEach(sel => {
    const current = sel.value;
    // build options
    const options = ['<option value="">Select product</option>'].concat(products.map(p => `<option value="${p.id}" data-price="${p.price}">${p.name} (${p.sku})</option>`));
    sel.innerHTML = options.join('\n');
    if (current) sel.value = current;
  });
}

async function refreshProductLists() {
  try {
    const products = await getAvailableProducts();
    populateQuickAdd(products);
    updateItemProductOptions(products);
  } catch (e) {
    console.warn('refreshProductLists failed', e);
  }
}

function attachAddToOrderHandler(button) {
  if (!button) return;
  button.addEventListener('click', (e) => {
    const b = e.currentTarget;
    const id = b.dataset.id;
    const name = b.dataset.name;
    const sku = b.dataset.sku;
    const price = b.dataset.price;
    const stock = b.dataset.stock;
    const prod = { id: id ? (id.toString().startsWith('local-') ? undefined : parseInt(id, 10)) : undefined, name, sku, price: price ? parseFloat(price) : undefined, stock: stock ? parseInt(stock, 10) : undefined, default_quantity: 1 };
    openOrderModal(prod);
  });
}

function renderLocalProducts() {
  try {
    // only run on products page (product modal exists)
    if (!document.getElementById('productModal')) return;
    const tbody = document.querySelector('.table tbody');
    if (!tbody) return;
    const existing = JSON.parse(localStorage.getItem('local_products') || '[]');
    // remove previously injected local product rows
    Array.from(tbody.querySelectorAll('tr.local-product')).forEach(r => r.remove());
    for (const p of existing) {
      const tr = document.createElement('tr');
      tr.className = 'local-product';
      tr.innerHTML = `<td>${p.sku}</td><td>${p.name}</td><td>$${p.price.toFixed(2)}</td><td>${p.stock}</td><td><a class="link" href="#">Edit</a> <button class="btn secondary add-to-order" data-id="${p.id}" data-name="${p.name}" data-sku="${p.sku}" data-price="${p.price}" data-stock="${p.stock}">Add to Order</button> <button class="btn danger delete-product" data-id="${p.id}">Delete</button></td>`;
      // insert at top of tbody
      tbody.insertBefore(tr, tbody.firstChild);
      // attach handler for this button
      const btn = tr.querySelector('.add-to-order');
      attachAddToOrderHandler(btn);
      // attach delete handler
      const delBtn = tr.querySelector('.delete-product');
      if (delBtn) {
        delBtn.addEventListener('click', () => deleteProduct(p.id, true, tr));
      }
    }
  } catch (e) {
    console.error('renderLocalProducts failed', e);
  }
}

// render any existing local products at startup (if on products page)
document.addEventListener('DOMContentLoaded', renderLocalProducts);

// ---------- Login modal and auth helpers ----------
// -------- Local auth: store users and session in localStorage --------
function getAuth() {
  try { return JSON.parse(localStorage.getItem('auth') || 'null'); } catch { return null; }
}
function isLoggedIn() {
  const a = getAuth();
  if (!a || !a.loggedIn) return false;
  if (a.exp && Date.now() > a.exp) { localStorage.removeItem('auth'); return false; }
  return true;
}
async function hashPassword(text) {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}
async function signupLocal({ name, email, password }) {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.some(u => (u.email || '').toLowerCase() === (email || '').toLowerCase())) {
    throw new Error('Email already registered');
  }
  const id = 'u-' + Date.now();
  const passwordHash = await hashPassword(password);
  users.push({ id, name: name || '', email, passwordHash, createdAt: new Date().toISOString() });
  localStorage.setItem('users', JSON.stringify(users));
  // auto-login
  const exp = Date.now() + 7*24*60*60*1000; // 7 days
  localStorage.setItem('auth', JSON.stringify({ loggedIn: true, userId: id, email, name: name || '', exp }));
  return { id, email };
}
async function loginLocal({ email, password }) {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const u = users.find(x => (x.email || '').toLowerCase() === (email || '').toLowerCase());
  if (!u) throw new Error('User not found');
  const pass = await hashPassword(password);
  if (u.passwordHash !== pass) throw new Error('Invalid password');
  const exp = Date.now() + 7*24*60*60*1000;
  localStorage.setItem('auth', JSON.stringify({ loggedIn: true, userId: u.id, email: u.email, name: u.name || '', exp }));
  return { id: u.id, email: u.email };
}
function logoutLocal() {
  localStorage.removeItem('auth');
}

function renderUserAreaInto(container){
  if (!container) return;
  container.innerHTML = '';
  if (!isLoggedIn()) {
    const link = document.createElement('a');
    link.href = 'auth.html?redirect=' + encodeURIComponent('home.html');
    link.textContent = 'Login / Signup';
    container.appendChild(link);
    return;
  }
  const auth = getAuth() || {};
  const initials = (auth.name || auth.email || 'U').trim().split(/\s+/).map(s=>s[0]).join('').slice(0,2).toUpperCase();
  const wrap = document.createElement('div');
  wrap.className = 'nav-user';

  const btn = document.createElement('button');
  btn.className = 'avatar-btn';
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-expanded', 'false');
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = initials;
  btn.appendChild(avatar);

  const menu = document.createElement('div');
  menu.className = 'dropdown-menu';
  menu.innerHTML = `
    <div class="dropdown-header">
      <div class="name">${auth.name || (auth.email || '').split('@')[0] || 'User'}</div>
      <div class="email">${auth.email || ''}</div>
    </div>
    <div class="dropdown-divider"></div>
    <div class="dropdown-item" id="ddAccount">Account</div>
    <div class="dropdown-item" id="ddLogout">Logout</div>
  `;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = wrap.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  function closeAllDropdowns(ev){
    if (!wrap.contains(ev.target)){
      wrap.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  }
  document.addEventListener('click', closeAllDropdowns);
  document.addEventListener('keydown', (ev)=>{ if (ev.key === 'Escape'){ wrap.classList.remove('open'); btn.setAttribute('aria-expanded','false'); }});

  menu.querySelector('#ddAccount').addEventListener('click', () => {
    // Navigate to auth.html as a simple profile page for now
    location.href = 'auth.html';
  });
  menu.querySelector('#ddLogout').addEventListener('click', () => {
    logoutLocal();
    renderUserArea();
    const path = (location.pathname || '').toLowerCase();
    if (path.endsWith('/home.html') || path.endsWith('home.html')) {
      location.replace('auth.html?redirect=' + encodeURIComponent('home.html'));
    }
  });

  wrap.appendChild(btn);
  wrap.appendChild(menu);
  container.appendChild(wrap);
}

function renderUserArea() {
  renderUserAreaInto(document.getElementById('userArea'));
  renderUserAreaInto(document.getElementById('navUserArea'));
}

// Require auth for dashboard page
function requireAuth() {
  const path = (location.pathname || '').toLowerCase();
  if (path.endsWith('/home.html') || path.endsWith('home.html')) {
    if (!isLoggedIn()) {
      const dest = 'auth.html?redirect=' + encodeURIComponent('home.html');
      location.replace(dest);
    }
  }
}
document.addEventListener('DOMContentLoaded', requireAuth);

// Replace modal-based login with redirect to auth page
function showLoginModal() { location.href = 'auth.html'; }
function closeLoginModal() { /* no-op for redirect approach */ }

// --- Product modal wiring ---
function openProductModal() {
  const modal = document.getElementById('productModal');
  const backdrop = document.getElementById('productBackdrop');
  if (modal) modal.style.display = 'flex';
  if (backdrop) backdrop.style.display = 'block';
}

function closeProductModal() {
  const modal = document.getElementById('productModal');
  const backdrop = document.getElementById('productBackdrop');
  if (modal) modal.style.display = 'none';
  if (backdrop) backdrop.style.display = 'none';
}

// Attach product modal handlers within initUI (add below existing handlers)
const _oldInitUI = initUI;
initUI = function() {
  _oldInitUI();

  const openProdBtn = document.getElementById('openProductModal');
  if (openProdBtn) openProdBtn.addEventListener('click', openProductModal);
  const closeProdBtn = document.getElementById('closeProductModal');
  if (closeProdBtn) closeProdBtn.addEventListener('click', closeProductModal);
  const productBackdrop = document.getElementById('productBackdrop');
  if (productBackdrop) productBackdrop.addEventListener('click', closeProductModal);
  const cancelProdBtn = document.getElementById('cancelProductBtn');
  if (cancelProdBtn) cancelProdBtn.addEventListener('click', (e) => { e.preventDefault(); closeProductModal(); });

  const productForm = document.getElementById('productForm');
  if (productForm) productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const payload = {
      name: fd.get('name'),
      sku: fd.get('sku'),
      price: parseFloat(fd.get('price')),
      stock: parseInt(fd.get('stock'), 10)
    };
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${API_BASE}/api/products`, { method: 'POST', headers, body: JSON.stringify(payload) });
      if (!res.ok) {
        // server error or not reachable — save locally
        saveProductLocally(payload);
        closeProductModal();
        showToast('Server unavailable — product saved locally.', 'info');
        renderLocalProducts();
        refreshProductLists();
        refreshDashboard();
        return;
      }
      const data = await res.json();
      closeProductModal();
      showToast('Product created.', 'success');
      // ideally refresh table; simple approach: reload page
      location.reload();
    } catch (err) {
      console.error('Failed to create product', err);
      saveProductLocally(payload);
      closeProductModal();
      showToast('Failed to reach server — product saved locally.', 'info');
      renderLocalProducts();
      refreshProductLists();
      refreshDashboard();
    }
  });

  // ensure any existing static add-to-order buttons (that may be present) have handlers
  document.querySelectorAll('.add-to-order').forEach(btn => {
    // skip if already has a bound listener by using a marker
    if (btn.dataset._bound === '1') return;
    attachAddToOrderHandler(btn);
    btn.dataset._bound = '1';
  });
  // add delete buttons for existing static product rows (if not present)
  document.querySelectorAll('.table tbody tr').forEach(tr => {
    // skip if we've already added delete controls
    if (tr.querySelector('.delete-product')) return;
    const lastTd = tr.lastElementChild || tr.querySelector('td:last-child');
    if (!lastTd) return;
    const addBtn = tr.querySelector('.add-to-order');
    const pid = addBtn ? addBtn.dataset.id : null;
    const del = document.createElement('button');
    del.className = 'btn danger delete-product';
    del.textContent = 'Delete';
    if (pid) del.dataset.id = pid;
    lastTd.appendChild(document.createTextNode(' '));
    lastTd.appendChild(del);
    del.addEventListener('click', () => {
      const id = del.dataset.id;
      const isLocal = id && String(id).startsWith('local-');
      deleteProduct(id || null, isLocal, tr);
    });
  });
};

// Ensure the new initUI runs (in case original initUI already executed earlier)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initUI);
} else {
  // run the new init to wire product modal and delete handlers
  initUI();
}

// Delete product helper: tries server delete when possible, otherwise removes local product
async function deleteProduct(id, isLocal, rowElement) {
  try {
      if (!id || isLocal || String(id).startsWith('local-')) {
      // remove from local storage
      const existing = JSON.parse(localStorage.getItem('local_products') || '[]');
      const filtered = existing.filter(p => String(p.id) !== String(id));
      localStorage.setItem('local_products', JSON.stringify(filtered));
      if (rowElement) rowElement.remove();
      renderLocalProducts();
      showToast('Local product removed.', 'success');
      refreshProductLists();
      refreshDashboard();
      return;
    }
    // Attempt server-side delete
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/api/products/${id}`, { method: 'DELETE', headers });
    if (!res.ok) {
      const txt = await res.text();
      showToast('Delete failed: ' + txt, 'error');
      return;
    }
    if (rowElement) rowElement.remove();
    showToast('Product deleted.', 'success');
    refreshProductLists();
  } catch (e) {
    console.error('deleteProduct failed', e);
    showToast('Failed to delete product (network error).', 'error');
  }
}
