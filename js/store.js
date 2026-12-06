/* STORE: product details, cart and checkout, flash sale. Loads after config.js and app.js. */
const S = {
 en:{add:"Add to cart",buy:"Buy now",details:"Details",cart:"Cart",empty:"Your cart is empty.",total:"Total",remove:"Remove",name:"Full name",phone:"Phone number",addr:"Delivery address or area",
  d_home:"Home delivery (Valley)",d_pick:"Pick up from shop",p_fp:"Fonepay QR",p_es:"eSewa",p_cod:"Cash on delivery",place:"Place order on WhatsApp",
  need:"Please fill in your name, phone and address.",flash:"Flash sale",ends:"Ends in",warranty:"Warranty",specs:"Specifications",related:"Related products",
  stock:"In stock",out:"Out of stock",scan:"Scan to pay",note:"Then send the payment screenshot in the WhatsApp chat.",
  thanks:"Your order was sent on WhatsApp. We confirm it after we check your payment."},
 ne:{add:"कार्टमा राख्नुहोस्",buy:"अहिले किन्नुहोस्",details:"विवरण",cart:"कार्ट",empty:"तपाईंको कार्ट खाली छ।",total:"जम्मा",remove:"हटाउनुहोस्",name:"पूरा नाम",phone:"फोन नम्बर",addr:"डेलिभरी ठेगाना वा क्षेत्र",
  d_home:"घरसम्म डेलिभरी (उपत्यका)",d_pick:"पसलबाट लैजाने",p_fp:"Fonepay QR",p_es:"eSewa",p_cod:"नगद (सामान आएपछि)",place:"WhatsApp मा अर्डर पठाउनुहोस्",
  need:"कृपया नाम, फोन र ठेगाना भर्नुहोस्।",flash:"फ्ल्यास सेल",ends:"सकिन्छ",warranty:"वारेन्टी",specs:"विशेषताहरू",related:"मिल्दा सामान",
  stock:"स्टकमा छ",out:"स्टक सकियो",scan:"तिर्न स्क्यान गर्नुहोस्",note:"त्यसपछि भुक्तानीको स्क्रिनसट WhatsApp मा पठाउनुहोस्।",
  thanks:"तपाईंको अर्डर WhatsApp मा पठाइयो। भुक्तानी जाँचेपछि हामी अर्डर पक्का गर्छौं।"}
};
const s = k => S[lang][k];
const KEY = "kmz_cart";
let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY) || "[]").filter(i => PRODUCTS.some(p => p.name === i.n)); } catch (e) {}
const find = n => PRODUCTS.find(p => p.name === n);
const deal = p => !!(p.salePrice && p.dealEnds && new Date(p.dealEnds) > new Date());
const cost = p => deal(p) ? p.salePrice : p.price;
const priceHtml = p => deal(p) ? `<s>${rs(p.price)}</s>${rs(p.salePrice)}` : rs(p.price);
const count = () => cart.reduce((a, i) => a + i.q, 0);
const total = () => cart.reduce((a, i) => a + cost(find(i.n)) * i.q, 0);
function paintFab(){ $("cartBtn").textContent = s("cart") + " (" + count() + ")"; }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} paintFab(); }
function addTo(n){ const i = cart.find(x => x.n === n); if (i) i.q++; else cart.push({n: n, q: 1}); save(); }

document.body.insertAdjacentHTML("beforeend", '<button class="cartfab" id="cartBtn" type="button"></button><dialog id="pd"></dialog><dialog id="cd"></dialog>');
$("products").insertAdjacentHTML("beforebegin", '<section class="wrap sec" id="deals" hidden></section>');

const acts = p => `<div class="acts"><button type="button" class="btn line" data-a="view">${s("details")}</button>${p.stock ? `<button type="button" class="btn" data-a="add">${s("add")}</button>` : ""}</div>`;

function decorate(){
  document.querySelectorAll("#grid .card").forEach(c => {
    if (c.dataset.n) return;
    const p = find(c.querySelector("h3").textContent); if (!p) return;
    c.dataset.n = p.name;
    if (deal(p)) c.querySelector(".price").innerHTML = priceHtml(p);
    c.querySelector(".body > .btn").insertAdjacentHTML("beforebegin", acts(p));
  });
}

function renderDeals(){
  const el = $("deals"), list = PRODUCTS.filter(deal);
  el.hidden = !list.length; if (!list.length) return;
  el.innerHTML = `<h2>${s("flash")} <span class="cd" id="cdt"></span></h2><div class="grid">` + list.map(p => {
    const i = imgsOf(p)[0];
    return `<article class="card" data-n="${esc(p.name)}"><div class="pic">${i ? `<img class="main" src="${esc(i)}" alt="${esc(p.name)}" onerror="imgMissing(this)">` : `<div class="mini">${esc(p.brand[0])}</div>`}</div><div class="body"><span class="kind">${esc(p.brand)}</span><h3>${esc(p.name)}</h3><span class="price">${priceHtml(p)}</span>${acts(p)}</div></article>`;
  }).join("") + "</div>";
  tick();
}
function tick(){
  const live = PRODUCTS.filter(deal), el = $("cdt");
  if (!live.length){ if (!$("deals").hidden){ renderDeals(); render(); } return; }
  if (!el) return;
  const sec = Math.max(0, Math.floor(Math.min(...live.map(p => new Date(p.dealEnds) - new Date())) / 1000));
  const z = n => String(n).padStart(2, "0"), d = Math.floor(sec / 86400);
  el.textContent = s("ends") + " " + (d ? d + "d " : "") + z(Math.floor(sec % 86400 / 3600)) + ":" + z(Math.floor(sec % 3600 / 60)) + ":" + z(sec % 60);
}
setInterval(tick, 1000);

let pdImgs = [], pdPos = 0;
function openPd(n){
  const p = find(n); pdImgs = imgsOf(p); pdPos = 0;
  const rel = PRODUCTS.filter(r => r.cat === p.cat && r !== p).slice(0, 3);
  $("pd").innerHTML = `<button type="button" class="x" data-a="close" aria-label="Close">&times;</button><div class="pdg" data-n="${esc(p.name)}">
    <div class="pdpic">${pdImgs.length ? `<img id="pdImg" src="${esc(pdImgs[0])}" alt="${esc(p.name)}" onload="imgOk(this)" onerror="imgMissing(this)">` : `<div class="mini">${esc(p.brand[0])}</div>`}${pdImgs.length > 1 ? `<button type="button" class="nv prev" data-a="pimg" data-d="-1" aria-label="Previous photo">&#8249;</button><button type="button" class="nv next" data-a="pimg" data-d="1" aria-label="Next photo">&#8250;</button>` : ""}</div>
    <div><span class="kind">${esc(p.brand)}</span><h2>${esc(p.name)}</h2><p class="price">${priceHtml(p)}</p>
    <p>${s(p.stock ? "stock" : "out")}${p.warranty ? " · " + s("warranty") + ": " + esc(p.warranty) : ""}</p>${p.desc ? `<p>${esc(p.desc)}</p>` : ""}
    <h3>${s("specs")}</h3><ul class="spl">${(p.specList || [["", p.specs]]).map(r => `<li>${r[0] ? `<b>${esc(r[0])}:</b> ` : ""}${esc(r[1])}</li>`).join("")}</ul>
    ${p.stock ? `<div class="acts"><button type="button" class="btn line" data-a="add">${s("add")}</button><button type="button" class="btn" data-a="buy">${s("buy")}</button></div>` : ""}
    ${rel.length ? `<h3>${s("related")}</h3><p>${rel.map(r => `<button type="button" class="lnk" data-a="view" data-n="${esc(r.name)}">${esc(r.name)}</button>`).join("")}</p>` : ""}</div></div>`;
  if (!$("pd").open) $("pd").showModal();
}

function paintLines(){
  $("cl").innerHTML = cart.map(i => {
    const p = find(i.n), n = esc(i.n);
    return `<li><span>${n}</span><span>${rs(cost(p) * i.q)}</span><span><button type="button" class="q" data-a="dec" data-n="${n}">&minus;</button> ${i.q} <button type="button" class="q" data-a="inc" data-n="${n}">+</button> <button type="button" class="lnk" data-a="del" data-n="${n}">${s("remove")}</button></span></li>`;
  }).join("");
  $("ct").innerHTML = `<b>${s("total")}: ${rs(total())}</b>`;
}
function openCart(){
  $("cd").innerHTML = `<button type="button" class="x" data-a="close" aria-label="Close">&times;</button><h2>${s("cart")}</h2>` + (cart.length
    ? `<ul class="cl" id="cl"></ul><p id="ct"></p><div class="fld">
       <input id="f_name" placeholder="${s("name")}" autocomplete="name"><input id="f_phone" type="tel" placeholder="${s("phone")}" autocomplete="tel"><input id="f_addr" placeholder="${s("addr")}" autocomplete="street-address">
       <select id="f_del"><option>${s("d_home")}</option><option>${s("d_pick")}</option></select>
       <select id="f_pay"><option value="fp">${s("p_fp")}</option><option value="es">${s("p_es")}</option><option value="cod">${s("p_cod")}</option></select></div>
       <p class="err" id="f_err"></p><button type="button" class="btn" data-a="place">${s("place")}</button>`
    : `<p>${s("empty")}</p>`);
  if (cart.length) paintLines();
  if (!$("cd").open) $("cd").showModal();
}
function place(){
  const v = id => $(id).value.trim();
  if (!v("f_name") || !v("f_phone") || !v("f_addr")){ $("f_err").textContent = s("need"); return; }
  const id = "KMZ" + String(Date.now()).slice(-6), pay = $("f_pay").value, amount = total();
  const lines = cart.map(i => i.q + " x " + i.n + " = " + rs(cost(find(i.n)) * i.q)).join("\n");
  const msg = `New order ${id}\nName: ${v("f_name")}\nPhone: ${v("f_phone")}\nAddress: ${v("f_addr")}\nDelivery: ${$("f_del").value}\nPayment: ${$("f_pay").selectedOptions[0].text}\n\n${lines}\nTotal: ${rs(amount)}`;
  const m = pay === "fp" ? PAYMENT.fonepay : pay === "es" ? PAYMENT.esewa : null;
  cart = []; save();
  window.open(waLink(msg), "_blank");
  $("cd").innerHTML = `<button type="button" class="x" data-a="close" aria-label="Close">&times;</button><h2>${id}</h2><p>${s("thanks")}</p>` + (m ? `<p><b>${s("scan")} ${rs(amount)}</b></p>${m.qr ? `<img class="payqr" src="${esc(m.qr)}" alt="" onerror="imgMissing(this)">` : ""}${m.number ? `<p>${esc(m.number)}</p>` : ""}<p>${s("note")}</p>` : "");
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, host = b.dataset.n ? b : b.closest("[data-n]"), n = host && host.dataset.n;
  if (a === "view") openPd(n);
  else if (a === "add") addTo(n);
  else if (a === "buy"){ addTo(n); $("pd").close(); openCart(); }
  else if (a === "close") b.closest("dialog").close();
  else if (a === "pimg"){ pdPos = (pdPos + (+b.dataset.d) + pdImgs.length) % pdImgs.length; $("pdImg").src = pdImgs[pdPos]; }
  else if (a === "place") place();
  else if (a === "inc" || a === "dec" || a === "del"){
    const it = cart.find(i => i.n === n); if (!it) return;
    if (a === "inc") it.q++; else if (a === "dec") it.q--; else it.q = 0;
    cart = cart.filter(i => i.q > 0); save();
    if (cart.length) paintLines(); else openCart();
  }
});
$("cartBtn").addEventListener("click", openCart);
new MutationObserver(() => { decorate(); renderDeals(); paintFab(); }).observe($("grid"), {childList: true});
decorate(); renderDeals(); paintFab();