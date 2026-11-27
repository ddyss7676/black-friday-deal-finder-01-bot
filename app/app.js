import { DEALS } from "./deals.js";

const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const discountPct = (d) => Math.round((1 - d.sale / d.usual) * 100);
const saving = (d) => d.usual - d.sale;

function dealScore(d) {
  let score = discountPct(d);
  if (d.recordLow) score += 8;
  score += Math.min(6, Math.floor(saving(d) / 200));
  return score;
}

function verdict(d) {
  const pct = discountPct(d);
  if (pct >= 40) return "Strong deal";
  if (pct >= 25) return "Good deal";
  return "Routine sale";
}

const params = new URLSearchParams(location.search);
if (params.get("view") === "editorial") document.body.classList.add("view-editorial");

const els = {
  stats: document.getElementById("stats"),
  search: document.getElementById("search"),
  category: document.getElementById("category"),
  store: document.getElementById("store"),
  discount: document.getElementById("discount"),
  sort: document.getElementById("sort"),
  grid: document.getElementById("dealGrid"),
  empty: document.getElementById("emptyState"),
  resultLine: document.getElementById("resultLine"),
  compare: document.getElementById("compareStrip"),
};

function fillSelect(select, values, allLabel) {
  select.innerHTML = "";
  const all = document.createElement("option");
  all.value = "";
  all.textContent = allLabel;
  select.appendChild(all);
  for (const v of values) {
    const o = document.createElement("option");
    o.value = v;
    o.textContent = v;
    select.appendChild(o);
  }
}

fillSelect(els.category, [...new Set(DEALS.map((d) => d.category))].sort(), "All categories");
fillSelect(els.store, [...new Set(DEALS.map((d) => d.store))].sort(), "All stores");

els.search.value = params.get("q") ?? "";
els.category.value = params.get("cat") ?? "";
els.store.value = params.get("store") ?? "";
els.discount.value = params.get("min") ?? "0";
els.sort.value = params.get("sort") ?? "score";

function renderStats() {
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const cats = new Set(DEALS.map((d) => d.category)).size;
  const best = Math.max(...DEALS.map(discountPct));
  els.stats.innerHTML =
    `<span class="stat"><strong>${DEALS.length}</strong> deals checked</span>` +
    `<span class="stat"><strong>${stores}</strong> stores</span>` +
    `<span class="stat"><strong>${cats}</strong> categories</span>` +
    `<span class="stat">deepest cut <strong>${best}%</strong></span>` +
    `<span class="stat">checked <strong>27 Nov 2026</strong></span>`;
}

function renderCompare() {
  const byProduct = new Map();
  for (const d of DEALS) {
    if (!byProduct.has(d.product)) byProduct.set(d.product, []);
    byProduct.get(d.product).push(d);
  }
  const dupes = [...byProduct.values()].filter((list) => list.length > 1);
  if (!dupes.length) { els.compare.hidden = true; return; }
  const parts = dupes.map((list) => {
    const sorted = [...list].sort((a, b) => a.sale - b.sale);
    const links = sorted.map((d) => `<a href="${d.url}" rel="noopener">${d.store} ${money(d.sale)}</a>`).join(" vs ");
    return `<p><strong>${sorted[0].product}:</strong> ${links} — ${sorted[0].store} is ${money(sorted[1].sale - sorted[0].sale)} cheaper.</p>`;
  });
  els.compare.innerHTML = `<h2>Same product, two stores</h2>` + parts.join("");
}

function cardHtml(d) {
  const pct = discountPct(d);
  const open = params.get("detail") === d.id;
  return `<article class="card" data-id="${d.id}">
    <div class="card-top"><span class="store-tag">${d.store}</span><span class="category-tag">${d.category}</span></div>
    <h3>${d.product}</h3>
    <div class="price-row"><span class="sale-price">${money(d.sale)}</span><span class="usual-price">${money(d.usual)}</span><span class="off-badge">-${pct}%</span></div>
    <p class="save-line">You save ${money(saving(d))} · <span class="score-chip">Deal score ${dealScore(d)}</span></p>
    <p class="verdict"><strong>${verdict(d)}.</strong></p>
    <p class="evidence">${d.evidence}</p>
    <p class="meta">Checked ${d.checked.replace("T", " ").replace("Z", " UTC")} · Source: <a href="${d.sourceUrl}" rel="noopener">${d.sourceName}</a></p>
    <div class="card-actions">
      <a class="store-link" href="${d.url}" rel="noopener">View at ${d.store}</a>
      <button class="detail-btn" data-detail="${d.id}" aria-expanded="${open}">${open ? "Hide details" : "Why this price?"}</button>
    </div>
    <div class="detail" ${open ? "" : "hidden"}>
      <p><strong>Note:</strong> ${d.note}</p>
      <p><strong>Math:</strong> ${money(d.usual)} usual − ${money(d.sale)} sale = ${money(saving(d))} saved (${pct}% off).</p>
      <p><strong>Before you buy:</strong> open the store link and confirm the live price, color and stock. This card records the price read at the check time above.</p>
    </div>
  </article>`;
}

function visibleDeals() {
  const q = els.search.value.trim().toLowerCase();
  const min = Number(els.discount.value);
  let list = DEALS.filter((d) => {
    if (els.category.value && d.category !== els.category.value) return false;
    if (els.store.value && d.store !== els.store.value) return false;
    if (discountPct(d) < min) return false;
    if (q && !(d.product + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const sorters = {
    score: (a, b) => dealScore(b) - dealScore(a),
    percent: (a, b) => discountPct(b) - discountPct(a),
    saving: (a, b) => saving(b) - saving(a),
    price: (a, b) => a.sale - b.sale,
  };
  return list.sort(sorters[els.sort.value] ?? sorters.score);
}

function render() {
  const list = visibleDeals();
  els.grid.innerHTML = list.map(cardHtml).join("");
  els.empty.hidden = list.length > 0;
  const bits = [];
  if (els.search.value.trim()) bits.push(`search “${els.search.value.trim()}”`);
  if (els.category.value) bits.push(els.category.value);
  if (els.store.value) bits.push(els.store.value);
  if (Number(els.discount.value) > 0) bits.push(`${els.discount.value}%+ off`);
  els.resultLine.textContent = `Showing ${list.length} of ${DEALS.length} deals` + (bits.length ? ` — ${bits.join(" · ")}` : " — sorted by deal score, best first");
  for (const btn of els.grid.querySelectorAll("[data-detail]")) {
    btn.addEventListener("click", () => {
      const card = btn.closest(".card");
      const detail = card.querySelector(".detail");
      const nowOpen = detail.hidden;
      detail.hidden = !nowOpen;
      btn.textContent = nowOpen ? "Hide details" : "Why this price?";
      btn.setAttribute("aria-expanded", String(nowOpen));
    });
  }
}

for (const el of [els.search, els.category, els.store, els.discount, els.sort]) {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
}

renderStats();
renderCompare();
render();
