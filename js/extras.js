/* EXTRAS: wishlist, product comparison and the shopping assistant. Loads after store.js. */
const X = {
 en:{wish:"Wishlist",cmp:"Compare",ask:"Ask assistant",addw:"Add to wishlist",remw:"Remove from wishlist",wEmpty:"Your wishlist is empty. Tap the heart on a product.",
  wAdded:"Added to wishlist",wRemoved:"Removed from wishlist",added:"Added to cart",cEmpty:"Pick at least 2 products to compare.",cMax:"You can compare up to 3 products.",
  aiT:"Shopping assistant",aiHi:"Hi! Tell me your budget and what you need, for example: best phone for gaming under Rs 40,000.",aiPh:"Type your question",send:"Send",
  none:"I could not find a product that fits. Try a higher budget or a different need, or message the shop on WhatsApp.",fits:"Best matches within budget",top:"Top picks:",
  closest:"Nothing fits that budget. The closest option is:",aiNote:"I only know the products on this website. Please confirm stock and price with the shop.",
  price:"Price",brandL:"Brand",catL:"Category",warranty:"Warranty",avail:"Availability",specs:"Specifications",na:"N/A"},
 ne:{wish:"इच्छा सूची",cmp:"तुलना",ask:"सहायकसँग सोध्नुहोस्",addw:"इच्छा सूचीमा राख्नुहोस्",remw:"इच्छा सूचीबाट हटाउनुहोस्",wEmpty:"तपाईंको इच्छा सूची खाली छ। मन परेको सामानमा मुटु थिच्नुहोस्।",
  wAdded:"इच्छा सूचीमा राखियो",wRemoved:"इच्छा सूचीबाट हटाइयो",added:"कार्टमा राखियो",cEmpty:"तुलना गर्न कम्तीमा २ सामान छान्नुहोस्।",cMax:"तपाईं अधिकतम ३ सामान तुलना गर्न सक्नुहुन्छ।",
  aiT:"किनमेल सहायक",aiHi:"नमस्ते! आफ्नो बजेट र चाहिएको कुरा भन्नुहोस्, जस्तै: गेमिङका लागि Rs 40,000 भित्रको राम्रो फोन।",aiPh:"आफ्नो प्रश्न लेख्नुहोस्",send:"पठाउनुहोस्",
  none:"मिल्दो सामान भेटिएन। बजेट बढाएर वा अर्को आवश्यकता भनेर हेर्नुहोस्, वा पसललाई WhatsApp गर्नुहोस्।",fits:"बजेटभित्रका राम्रा विकल्प",top:"राम्रा विकल्प:",
  closest:"त्यो बजेटमा केही मिलेन। सबैभन्दा नजिकको विकल्प:",aiNote:"म यो वेबसाइटमा भएका सामानबारे मात्र जान्दछु। स्टक र मूल्य पसलसँग पक्का गर्नुहोस्।",
  price:"मूल्य",brandL:"ब्रान्ड",catL:"श्रेणी",warranty:"वारेन्टी",avail:"उपलब्धता",specs:"विशेषताहरू",na:"उपलब्ध छैन"}
};
const x = k => X[lang][k];
const CH = [["Best phone under Rs 30,000","Rs 30,000 भित्रको राम्रो फोन","best phone under 30000"],["Phone for gaming","गेमिङ फोन","phone for gaming"],
  ["Best camera phone","राम्रो क्यामेरा फोन","best camera phone"],["Cheapest phone","सबैभन्दा सस्तो फोन","cheapest phone"],["Phone charger","फोन चार्जर","phone charger"]];
const WK = "kmz_wish";
let wish = [], cmp = [], aiLog = "", tt;
try { wish = JSON.parse(localStorage.getItem(WK) || "[]").filter(n => find(n)); } catch (e) {}
const saveW = () => { try { localStorage.setItem(WK, JSON.stringify(wish)); } catch (e) {} };

document.body.insertAdjacentHTML("beforeend", '<dialog id="wd"></dialog><dialog id="cmpd"></dialog><dialog id="ai"></dialog><button class="aifab" id="aiBtn" type="button"></button><div class="toast" id="toast" popover="manual" role="status"></div>');
$("lang").insertAdjacentHTML("beforebegin", '<button class="tb" id="wishBtn" type="button"></button><button class="tb" id="cmpBtn" type="button"></button>');

function toast(m){
  const el = $("toast"); el.textContent = m;
  try { if (!el.matches(":popover-open")) el.showPopover(); } catch (e) { el.classList.add("on"); }
  clearTimeout(tt);
  tt = setTimeout(() => { try { el.hidePopover(); } catch (e) {} el.classList.remove("on"); }, 2200);
}
function paint(){
  $("wishBtn").innerHTML = "\u2665 <span class=\"lb\">" + x("wish") + "</span> (" + wish.length + ")";
  $("cmpBtn").innerHTML = "\u21C4 <span class=\"lb\">" + x("cmp") + "</span> (" + cmp.length + ")";
  $("aiBtn").textContent = x("ask");
  document.querySelectorAll(".heart").forEach(b => { const on = wish.includes(b.dataset.n); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? x("remw") : x("addw")); });
  document.querySelectorAll(".cmpb").forEach(b => { b.setAttribute("aria-pressed", cmp.includes(b.dataset.n)); b.setAttribute("aria-label", x("cmp")); });
}
function decorateX(){
  document.querySelectorAll("#grid .card, #deals .card").forEach(c => {
    const pic = c.querySelector(".pic"), h = c.querySelector("h3");
    if (!pic || !h || pic.querySelector(".heart")) return;
    const n = h.textContent; if (!find(n)) return;
    pic.insertAdjacentHTML("beforeend", `<button type="button" class="pk heart" data-a="wish" data-n="${esc(n)}">&#9829;</button><button type="button" class="pk cmpb" data-a="cmp" data-n="${esc(n)}">&#8644;</button>`);
  });
  paint();
}
function toggleWish(n){
  const i = wish.indexOf(n);
  if (i < 0) wish.push(n); else wish.splice(i, 1);
  saveW(); paint(); toast(x(i < 0 ? "wAdded" : "wRemoved"));
  if ($("wd").open) openWish();
}
function toggleCmp(n){
  const i = cmp.indexOf(n);
  if (i >= 0) cmp.splice(i, 1);
  else if (cmp.length >= 3){ toast(x("cMax")); return; }
  else cmp.push(n);
  paint();
  if ($("cmpd").open) openCmp();
}
function openWish(){
  $("wd").innerHTML = `<button type="button" class="x" data-a="close" aria-label="Close">&times;</button><h2>${x("wish")}</h2>` + (wish.length
    ? `<ul class="cl">` + wish.map(n => { const p = find(n), e = esc(n);
        return `<li><span>${e}</span><span class="price">${priceHtml(p)}</span><span><button type="button" class="lnk" data-a="view" data-n="${e}">${s("details")}</button>${p.stock ? `<button type="button" class="lnk" data-a="add" data-n="${e}">${s("add")}</button>` : ""}<button type="button" class="lnk" data-a="wish" data-n="${e}">${s("remove")}</button></span></li>`; }).join("") + "</ul>"
    : `<p>${x("wEmpty")}</p>`);
  if (!$("wd").open) $("wd").showModal();
}
function openCmp(){
  if (cmp.length < 2){ toast(x("cEmpty")); if ($("cmpd").open) $("cmpd").close(); return; }
  const ps = cmp.map(find), labels = [];
  ps.forEach(p => (p.specList || []).forEach(r => { if (r[0] && !labels.includes(r[0])) labels.push(r[0]); }));
  const val = (p, l) => { const r = (p.specList || []).find(r => r[0] === l); return r ? esc(r[1]) : x("na"); };
  const row = (l, f) => `<tr><th>${esc(l)}</th>${ps.map(p => `<td>${f(p)}</td>`).join("")}</tr>`;
  let rows = row(x("price"), p => `<span class="price">${priceHtml(p)}</span>`) + row(x("brandL"), p => esc(p.brand)) + row(x("catL"), p => esc(t("c_" + p.cat)))
    + row(x("warranty"), p => p.warranty ? esc(p.warranty) : x("na")) + row(x("avail"), p => s(p.stock ? "stock" : "out"))
    + labels.map(l => row(l, p => val(p, l))).join("");
  if (ps.some(p => !(p.specList && p.specList.length))) rows += row(x("specs"), p => p.specList && p.specList.length ? x("na") : esc(p.specs));
  const head = ps.map(p => { const i = imgsOf(p)[0]; return `<th>${i ? `<img class="cimg" src="${esc(i)}" alt="" onerror="imgMissing(this)">` : ""}${esc(p.name)}</th>`; }).join("");
  const foot = ps.map(p => `<td>${p.stock ? `<button type="button" class="lnk" data-a="add" data-n="${esc(p.name)}">${s("add")}</button>` : ""}<button type="button" class="lnk" data-a="cmp" data-n="${esc(p.name)}">${s("remove")}</button></td>`).join("");
  $("cmpd").innerHTML = `<button type="button" class="x" data-a="close" aria-label="Close">&times;</button><h2>${x("cmp")}</h2><div class="tw"><table class="ct"><thead><tr><th></th>${head}</tr></thead><tbody>${rows}<tr><th></th>${foot}</tr></tbody></table></div>`;
  if (!$("cmpd").open) $("cmpd").showModal();
}

/* ----- shopping assistant: reads the question and ranks products from config.js ----- */
Object.assign(X.en, {unknown:"I could not find that in our stock list. Please message the shop on WhatsApp and ask if we can get it for you.",
  help:"I can help you choose by budget, brand or need, for example: latest iPhone, best camera phone under Rs 40,000, or phone charger.", found:"Here is what we have:"});
Object.assign(X.ne, {unknown:"यो हाम्रो स्टक सूचीमा भेटिएन। कृपया पसललाई WhatsApp मा सोध्नुहोस्, हामी मगाइदिन सक्छौं कि हेर्छौं।",
  help:"म बजेट, ब्रान्ड वा आवश्यकताका आधारमा छान्न मद्दत गर्न सक्छु, जस्तै: नयाँ iPhone, Rs 40,000 भित्रको राम्रो क्यामेरा फोन, वा फोन चार्जर।", found:"हामीसँग भएका विकल्प:"});
CH.unshift(["Latest iPhone", "\u0928\u092F\u093E\u0901 iPhone", "latest iphone"]);
const num = q => q.replace(/[\u0966-\u096F]/g, d => "\u0966\u0967\u0968\u0969\u096A\u096B\u096C\u096D\u096E\u096F".indexOf(d)).replace(/(\d),(?=\d)/g, "$1");
function budgetOf(q){
  let m = q.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|\u0932\u093E\u0916)/i); if (m) return +m[1] * 100000;
  m = q.match(/(?:under|below|within|budget|less than|max|upto|up to|rs\.?|npr)\s*(?:of\s*)?(?:rs\.?|npr)?\s*(\d+(?:\.\d+)?)\s*(k\b)?/i);
  if (m) return +m[1] * (m[2] ? 1000 : 1);
  m = q.match(/(\d{4,7})\s*(?:\u092D\u093F\u0924\u094D\u0930|\u092E\u0941\u0928\u093F|\u0938\u092E\u094D\u092E)/); if (m) return +m[1];
  m = q.match(/(\d+(?:\.\d+)?)\s*k\b/i); if (m) return +m[1] * 1000;
  return null;
}
function feats(p){
  const t = [p.specs].concat((p.specList || []).map(r => r[0] + ": " + r[1])).join(" , ");
  const rm = t.match(/(\d+)\s*GB\s*RAM/i) || t.match(/RAM:?\s*(\d+)\s*GB/i), rest = rm ? t.replace(rm[0], "") : t;
  let st = 0; (rest.match(/(\d+)\s*(?:GB|TB)\b/gi) || []).forEach(m => { const v = parseInt(m, 10) * (/TB/i.test(m) ? 1024 : 1); if (v > st) st = v; });
  const mah = t.match(/(\d{4,5})\s*mAh/i), mp = t.match(/(\d+)\s*MP/i), hz = t.match(/(\d+)\s*Hz/i);
  return {ram: rm ? +rm[1] : 0, st: st, mah: mah ? +mah[1] : 0, mp: mp ? +mp[1] : 0, hz: hz ? +hz[1] : 0};
}
/* newest first: uses released:"2025-09" if both products have it, otherwise the model number in the name */
const ver = p => Math.max(0, ...(p.name.match(/\d+/g) || []).map(Number).filter(n => n < 100));
const newer = (a, b) => (a.released && b.released) ? Date.parse(b.released) - Date.parse(a.released) : ver(b) - ver(a);
const STOP = /^(the|for|and|with|best|good|great|nice|phone|phones|mobile|mobiles|under|below|within|about|price|prices|need|want|show|give|buy|new|latest|newest|newer|recent|cheap|cheapest|lowest|budget|please|have|you|your|any|which|what|that|this|from|get|can|could|would|like|looking|find|recommend|suggest|something|tell|help|know|ram|storage|screen|display|battery|camera|photo|video|selfie|gaming|game|games|work|office|study|student|program|programming|coding|code|editing|multitask|hello|hey|namaste|thanks|thank|okay|refurb|refurbished|used|second|hand|secondhand|case|cover|charger|earbuds|earbud|earphone|earphones|cable|accessory|accessories|stand|power|bank|rupees|rupee|npr|less|than|around|approx|over|above|more|maybe|just|only|some|ones|one|few|most|also|much|many|very|really|better|cool|top|high|higher|low|lower|cost|costs|affordable|value|money|quality|long|lasting|last|big|small|size|large|light|slim|strong|powerful|quick|smooth|performance|speed|got|are|there|does|how|who|why|where|when|will|should|our|available|stock|sale|offer|offers|deal|deals)$/;
function reply(raw){
  const q = num(raw).toLowerCase(), budget = budgetOf(q);
  const acc = /case|cover|charger|earbud|earphone|cable|accessor|stand|power ?bank|\u091A\u093E\u0930\u094D\u091C\u0930|\u0915\u0947\u0938|\u0907\u092F\u0930\u092C\u0921/.test(q);
  const refurbOnly = /refurb|used|second ?hand/.test(q), cheap = /cheap|cheapest|lowest|budget|\u0938\u0938\u094D\u0924\u094B/.test(q);
  const latest = /latest|newest|newer|recent|\u0928\u092F\u093E\u0901/.test(q);
  const I = {work: /program|coding|code|work|study|student|office|multitask|editing/, game: /gam|pubg|free ?fire|\u0917\u0947\u092E|\u0916\u0947\u0932/, cam: /camera|photo|video|selfie|\u0915\u094D\u092F\u093E\u092E\u0947\u0930\u093E/, batt: /battery|long ?last|\u092C\u094D\u092F\u093E\u091F\u094D\u0930\u0940/};
  const on = Object.keys(I).filter(k => I[k].test(q));
  const names = PRODUCTS.map(p => (p.brand + " " + p.name).toLowerCase());
  const words = q.replace(/[^a-z ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !STOP.test(w));
  const known = words.filter(w => names.some(n => n.includes(w))), unknown = words.filter(w => !known.includes(w));
  const wa = `<a class="lnk" target="_blank" rel="noopener" href="${waLink("Hello " + SHOP.name + ", I am looking for: " + raw)}">${esc(t("waBar"))}</a>`;
  if (/laptop|computer|tablet|ipad|macbook|console|playstation|xbox|\btv\b|television|smartwatch/.test(q) || (!known.length && unknown.length)) return `<p>${esc(x("unknown"))}</p><p>${wa}</p>`;
  if (!(budget || acc || refurbOnly || cheap || latest || on.length || known.length)) return `<p>${esc(x("help"))}</p>`;
  let pool = PRODUCTS.filter(p => p.stock && (acc ? p.cat === "acc" : refurbOnly ? p.cat === "refurb" : p.cat !== "acc"));
  if (known.length) pool = pool.filter(p => known.some(w => (p.brand + " " + p.name).toLowerCase().includes(w)));
  else if (acc){
    const ws = q.replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 3 && !/under|below|best|with|need|want|phone|within/.test(w));
    const hit = pool.filter(p => ws.some(w => (p.name + " " + p.specs).toLowerCase().includes(w))); if (hit.length) pool = hit;
  }
  if (!pool.length) return `<p>${esc(x("none"))}</p><p>${wa}</p>`;
  let list = budget ? pool.filter(p => cost(p) <= budget) : pool, closest = false;
  if (budget && !list.length){ list = pool.slice().sort((a, b) => cost(a) - cost(b)).slice(0, 1); closest = true; }
  const sc = p => { if (acc || cheap) return -cost(p); const f = feats(p); let v = 0;
    if (on.includes("work")) v += f.ram * 3 + f.st / 32; if (on.includes("game")) v += f.ram * 3 + f.hz / 10 + f.mah / 1000;
    if (on.includes("cam")) v += f.mp / 2; if (on.includes("batt")) v += f.mah / 200;
    if (!on.length) v += f.ram * 2 + f.st / 32 + f.mah / 1000; return v; };
  list = list.slice().sort(latest && !cheap ? (a, b) => ((b.cat === "new") - (a.cat === "new")) || newer(a, b) : (a, b) => sc(b) - sc(a) || cost(a) - cost(b)).slice(0, 3);
  const why = p => { const f = feats(p), b = [];
    if (f.ram) b.push(f.ram + " GB RAM"); if (f.st) b.push(f.st + " GB storage"); if (f.mah) b.push(f.mah + " mAh battery"); if (f.mp) b.push(f.mp + " MP camera"); if (f.hz) b.push(f.hz + " Hz screen");
    return b.length ? b.join(", ") : p.specs; };
  const intro = closest ? x("closest") : budget ? x("fits") + " " + rs(budget) + ":" : known.length ? x("found") : x("top");
  return `<p>${esc(intro)}</p><ul class="rec">` + list.map(p => `<li><b>${esc(p.name)}</b> <span class="price">${priceHtml(p)}</span><br><small>${esc(why(p))}</small><br><button type="button" class="lnk" data-a="view" data-n="${esc(p.name)}">${s("details")}</button><button type="button" class="lnk" data-a="add" data-n="${esc(p.name)}">${s("add")}</button></li>`).join("") + `</ul><small>${esc(x("aiNote"))}</small>`;
}
function ask(raw){
  const q = String(raw).trim(), log = $("aiLog"); if (!q || !log) return;
  log.insertAdjacentHTML("beforeend", `<div class="msg me">${esc(q)}</div><div class="msg bot">${reply(q)}</div>`);
  log.scrollTop = log.scrollHeight; aiLog = log.innerHTML; $("aiQ").value = "";
}
function openAi(){
  const i = lang === "en" ? 0 : 1;
  $("ai").innerHTML = `<button type="button" class="x" data-a="close" aria-label="Close">&times;</button><h2>${x("aiT")}</h2>
    <div class="log" id="aiLog">${aiLog || `<div class="msg bot">${esc(x("aiHi"))}</div>`}</div>
    <div class="chipr">${CH.map(c => `<button type="button" data-a="aiq" data-q="${esc(c[2])}">${esc(c[i])}</button>`).join("")}</div>
    <form id="aiF"><input id="aiQ" placeholder="${esc(x("aiPh"))}" autocomplete="off"><button class="btn" type="submit">${x("send")}</button></form>`;
  if (!$("ai").open) $("ai").showModal();
  $("aiQ").focus();
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, n = b.dataset.n;
  if (a === "wish") toggleWish(n); else if (a === "cmp") toggleCmp(n);
  else if (a === "aiq") ask(b.dataset.q); else if (a === "add") toast(x("added"));
});
document.addEventListener("submit", e => { if (e.target.id === "aiF"){ e.preventDefault(); ask($("aiQ").value); } });
$("wishBtn").addEventListener("click", openWish);
$("cmpBtn").addEventListener("click", openCmp);
$("aiBtn").addEventListener("click", openAi);
new MutationObserver(decorateX).observe($("grid"), {childList: true});
new MutationObserver(decorateX).observe($("deals"), {childList: true});
new MutationObserver(() => {
  const d = $("pd").querySelector(".pdg"); if (!d || d.querySelector(".xtra")) return;
  const e = esc(d.dataset.n);
  d.lastElementChild.insertAdjacentHTML("beforeend", `<p class="xtra"><button type="button" class="lnk" data-a="wish" data-n="${e}">&#9829; ${x("wish")}</button><button type="button" class="lnk" data-a="cmp" data-n="${e}">&#8644; ${x("cmp")}</button></p>`);
}).observe($("pd"), {childList: true});
decorateX();