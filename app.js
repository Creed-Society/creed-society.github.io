/* =========================================================
   CREED — interacciones
   Edita CONFIG y PRODUCTS para cambiar precios, stock, etc.
   ========================================================= */

const CONFIG = {
  // Número de WhatsApp para recibir pedidos (formato internacional sin "+", ej. "5218112345678").
  // Si lo dejas vacío, el botón "Finalizar pedido" solo muestra un aviso.
  whatsapp: "528681907445",
  currency: "MXN",
  freeShipping: 1200,
};

const PRODUCTS = [
  { id: "tank", name: "Training Society 868", line: "Cut-Off Tank", cat: "tank", price: 650, soldOut: true, tag: "Conjunto", set: "training", pair: "shorts",
    desc: "Tank sin mangas para entrenar. 868 al frente con logos pequeños, Training Society en la espalda.", img: "tank" },
  { id: "shorts", name: "Training Society Shorts", line: "Track Short", cat: "short", price: 650, soldOut: true, tag: "Conjunto", set: "training", pair: "tank",
    desc: "Short con vivos blancos laterales, cintura con cordón y CREED 868 en la pierna.", img: "shorts" },
  // locked: "soon" = la que sigue (se ve censurada pero con nombre); true = censurada por completo
  { id: "jersey", name: "Block Jersey", line: "Unisex V-Neck", cat: "playera", price: 599, preorder: true, tag: "Preventa", hot: true,
    desc: "Bloques negro y blanco en hombros, logo oval al frente y C.REED en la espalda. Vibra de uniforme.", img: "jersey" },
  { id: "society", name: "Creed Society Tiger", line: "Sun Fade Distressed Boxy", cat: "playera", price: 649, locked: true,
    desc: "Lavado sun fade y bordes desgastados.", img: "society" },
  { id: "vision", name: "Vision", line: "Vintage Washed Oversized", cat: "playera", price: 699, locked: true,
    desc: "Corte oversized con lavado vintage.", img: "vision" },
  { id: "spider", name: "Web Studded", line: "Washed Boxy Studded", cat: "playera", price: 699, locked: true,
    desc: "Cuello con estoperoles metálicos.", img: "spider" },
  { id: "tiger", name: "CS Tiger", line: "Boxy Tee", cat: "playera", price: 549, locked: true,
    desc: "La básica que no es básica.", img: "tiger" },
  { id: "tribal", name: "Tribal Pinstripe", line: "Boxy Tee", cat: "playera", price: 599, locked: true,
    desc: "Tela con rayas finas.", img: "tribal" },
];
// Cómo se muestra una prenda bloqueada
const isLocked = (p) => !!p.locked;
const isSoon = (p) => p.locked === "soon";
const isSoldOut = (p) => !!p.soldOut;
const isPre = (p) => !!p.preorder;
const onRequest = (p) => isSoldOut(p) || isPre(p);
const priceHTML = (p) => (isSoldOut(p) ? `<s class="was">${money(p.price)}</s> <span class="sold">Sold Out</span>` : isPre(p) ? `<span class="sold">Preventa</span>` : money(p.price));
function orderOnRequest(p, size, qty) {
  const msg = `Hola CREED ✦ ${isPre(p) ? "Quiero apartar en preventa" : "Me interesa pedir sobre pedido (precio de reposición)"}:\n• ${p.name} — talla ${size} x${qty}\n¿Me pasan precio y tiempo de entrega?`;
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}
const shownName = (p) => (!isLocked(p) || isSoon(p) ? p.name : "Clasificada");
function lockedToast(p) {
  if (isSoon(p)) { goPreventa(p.id); return toast("✦ Block Jersey ya está en preventa — apártala aquí"); }
  toast("✦ Esta prenda todavía no se revela");
}
function goPreventa(id) {
  window.pvSelect?.(id);
  document.getElementById("preventa").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}
const SIZES = ["S", "M", "L", "XL", "XXL"];

/* ---------- helpers ---------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const money = (n) => "$" + n.toLocaleString("es-MX") + " " + CONFIG.currency;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const img = (p, side) => `assets/p/${p.img}-${side}.jpg?v=16`;
// Fotos con modelo: assets/looks/<id>-front.jpg, <id>-back.jpg, <id>-extra.jpg (opcionales)
const LOOK_SLOTS = ["front", "back", "extra"];
const lookSrc = (p, slot) => `assets/looks/${p.id}-${slot}.jpg?v=16`;
// Las prendas censuradas solo tienen una copia ya desenfocada en assets/c/; sus fotos originales no se publican.
const censoredSrc = (p) => `assets/c/${p.id}.jpg?v=16`;
const cardFront = (p) => (isLocked(p) ? censoredSrc(p) : (p.looks && p.looks[0]) || img(p, "front"));
const cardBack = (p) => (p.looks && p.looks[1]) || img(p, "back");
function gallery(p) {
  const g = (p.looks || []).map((src, i) => ({ src, label: "Look " + (i + 1) }));
  g.push({ src: img(p, "front"), label: "Frente" }, { src: img(p, "back"), label: "Espalda" });
  return g;
}
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

let toastT;
function toast(msg) {
  const t = $("#toast");
  t.innerHTML = msg;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- loader + hero split ---------- */
(function intro() {
  const word = $("[data-split]");
  word.innerHTML = [...word.textContent].map((c, i) => `<span class="ch" style="transition-delay:${0.06 * i + 0.1}s">${c}</span>`).join("");

  document.body.classList.add("is-loading");
  const out = $("#loaderCount");
  const start = performance.now();
  const dur = reduce ? 200 : 1300;
  (function tick(now) {
    const p = clamp((now - start) / dur, 0, 1);
    out.textContent = String(Math.round(p * 100)).padStart(3, "0");
    if (p < 1) return requestAnimationFrame(tick);
    $("#loader").classList.add("is-done");
    document.body.classList.remove("is-loading");
    setTimeout(() => document.body.classList.add("is-ready"), 250);
  })(start);
})();

/* ---------- pointer driven: cursor, ambient, hero tilt ---------- */
const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
const cur = { x: mouse.x, y: mouse.y };
const blobA = { x: mouse.x, y: mouse.y };
const blobB = { x: mouse.x, y: mouse.y };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

const cursor = $("#cursor"), dot = $("#cursorDot"), cursorLabel = $("#cursorLabel");
const heroMark = $("#heroMark img"), heroCard = $("#heroCard");

function frame() {
  const k = reduce ? 1 : 0.18;
  cur.x = lerp(cur.x, mouse.x, k); cur.y = lerp(cur.y, mouse.y, k);
  blobA.x = lerp(blobA.x, mouse.x, 0.05); blobA.y = lerp(blobA.y, mouse.y, 0.05);
  blobB.x = lerp(blobB.x, innerWidth - mouse.x, 0.03); blobB.y = lerp(blobB.y, innerHeight - mouse.y, 0.03);
  if (finePointer) {
    cursor.style.transform = `translate(${cur.x}px, ${cur.y}px)`;
    dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
  }
  $("#blobA").style.transform = `translate(${blobA.x}px, ${blobA.y}px)`;
  $("#blobB").style.transform = `translate(${blobB.x}px, ${blobB.y}px)`;

  if (!reduce && scrollY < innerHeight) {
    const nx = mouse.x / innerWidth - 0.5, ny = mouse.y / innerHeight - 0.5;
    heroMark.style.transform = `rotateY(${nx * 50}deg) rotateX(${-ny * 30}deg)`;
    heroCard.style.transform = `perspective(900px) rotateY(${nx * -10}deg) rotateX(${ny * 8}deg)`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// cursor states (delegated)
document.addEventListener("pointerover", (e) => {
  const lab = e.target.closest("[data-cursor]");
  if (lab) { cursor.classList.add("is-label"); cursorLabel.textContent = lab.dataset.cursor; return; }
  if (e.target.closest("a, button, input, .hotspot")) cursor.classList.add("is-hover");
});
document.addEventListener("pointerout", (e) => {
  const to = e.relatedTarget;
  if (!to || !to.closest("[data-cursor]")) cursor.classList.remove("is-label");
  if (!to || !to.closest("a, button, input, .hotspot")) cursor.classList.remove("is-hover");
});

// magnetic buttons
if (finePointer && !reduce) {
  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
    });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  });
}

/* ---------- nav ---------- */
let lastY = scrollY;
addEventListener("scroll", () => {
  const y = scrollY;
  $("#nav").classList.toggle("is-hidden", y > lastY && y > 300 && !document.body.classList.contains("lock"));
  lastY = y;
}, { passive: true });

const navLinks = $$(".nav__links a");
const sectionObs = new IntersectionObserver((ents) => {
  ents.forEach((en) => {
    if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
["shop", "preventa", "esencia", "room", "club"].forEach((id) => sectionObs.observe(document.getElementById(id)));

const menuBtn = $("#menuBtn"), mobileMenu = $("#mobileMenu");
menuBtn.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") !== "true";
  menuBtn.setAttribute("aria-expanded", open);
  mobileMenu.classList.toggle("is-open", open);
  document.body.classList.toggle("lock", open);
});
$$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => menuBtn.click()));

/* ---------- marquee reacts to scroll velocity ---------- */
(function marquee() {
  const track = $("#marquee");
  let x = 0, dir = -1, vel = 0, prev = scrollY;
  (function loop() {
    const d = scrollY - prev; prev = scrollY;
    if (d !== 0) dir = d > 0 ? -1 : 1;
    vel = lerp(vel, Math.abs(d) * 0.6, 0.1);
    x += dir * (reduce ? 0 : 0.6 + vel);
    const half = track.scrollWidth / 2;
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    track.style.transform = `translate3d(${x}px,0,0)`;
    requestAnimationFrame(loop);
  })();
})();

/* ---------- hero featured card ---------- */
(function heroCardCycle() {
  const featured = PRODUCTS.filter((p) => !isLocked(p)).map((p) => p.id);
  let i = 0, side = "back";
  const box = $("#heroCardImg"), pic = $("#heroCardPic");
  const show = (id, s) => {
    const p = byId(id);
    box.classList.add("flip");
    setTimeout(() => {
      pic.src = img(p, s);
      pic.alt = `${p.name}, ${s === "back" ? "espalda" : "frente"}`;
      $("#heroCardName").textContent = p.name;
      $("#heroCardPrice").innerHTML = priceHTML(p);
      box.classList.remove("flip");
    }, 320);
  };
  $("#heroCardFlip").addEventListener("click", (e) => {
    e.stopPropagation();
    side = side === "back" ? "front" : "back";
    show(featured[i], side);
    restart();
  });
  heroCard.addEventListener("click", () => openModal(featured[i]));
  heroCard.dataset.cursor = "Ver";
  let timer;
  const restart = () => { clearInterval(timer); timer = setInterval(() => { i = (i + 1) % featured.length; side = "back"; show(featured[i], side); }, 4500); };
  restart();
})();

/* ---------- shop grid ---------- */
const grid = $("#grid");
function renderGrid() {
grid.innerHTML = PRODUCTS.map((p, i) => {
  if (isLocked(p)) {
    const soon = isSoon(p);
    return `
  <article class="card enter is-locked${soon ? " is-soon" : ""}" data-id="${p.id}" data-cat="${p.cat}" style="animation-delay:${i * 0.06}s" data-cursor="${soon ? "Pronto" : "Oculta"}">
    <div class="card__inner">
      <div class="card__img">
        <img class="front censor${p.looks?.length ? " is-look" : ""}" src="${cardFront(p)}" alt="" loading="lazy" aria-hidden="true" />
        <span class="censor-label">${soon ? "<b>Lo que sigue</b><span class=mono>Próximamente</span>" : "<b>Clasificada</b><span class=mono>Aún no se revela</span>"}</span>
        ${soon ? `<span class="card__badge"><span class="tag hot">Lo que sigue</span></span>` : ""}
        <span class="card__side">0${i + 1}</span>
      </div>
    </div>
    <div class="card__meta">
      <div><h3>${soon ? p.name : '<span class="redact" aria-label="Nombre oculto"></span>'}</h3><p class="mono muted">${soon ? "Próximamente" : "Muy pronto"}</p></div>
      <span class="card__price muted">—</span>
    </div>
  </article>`;
  }
  return `
  <article class="card enter" data-id="${p.id}" data-cat="${p.cat}" data-set="${p.set || ""}" style="animation-delay:${i * 0.06}s" data-cursor="Ver">
    <div class="card__inner">
      <div class="card__img">
        <img class="front${p.looks?.length ? " is-look" : ""}" src="${cardFront(p)}" alt="${p.name} — frente" loading="lazy" />
        <img class="back${p.looks?.length > 1 ? " is-look" : ""}" src="${cardBack(p)}" alt="${p.name} — espalda" loading="lazy" />
        <span class="card__shine"></span>
        ${isSoldOut(p) ? `<span class="card__badge"><span class="tag sold">Sold Out</span></span>` : p.tag ? `<span class="card__badge"><span class="tag ${p.hot ? "hot" : ""}">${p.tag}</span></span>` : ""}
        ${isSoldOut(p) ? `<span class="card__order mono">Sobre pedido</span>` : isPre(p) ? `<span class="card__order mono">Apártala ya</span>` : ""}
        <span class="card__side">0${i + 1}</span>
        ${onRequest(p) ? "" : `<button class="card__quick" aria-label="Agregar ${p.name} rápido" data-quick="${p.id}">+</button>`}
      </div>
    </div>
    <div class="card__meta">
      <div><h3>${p.name}</h3><p class="mono muted">${p.line}</p></div>
      <span class="card__price">${priceHTML(p)}</span>
    </div>
  </article>`;
}).join("");
bindTilt();
}
$("#countAll").textContent = PRODUCTS.length;
if (!finePointer) $(".shop__hint").innerHTML = "Toca una prenda para ver frente y espalda · Agotadas: disponibles sobre pedido";

grid.addEventListener("click", (e) => {
  const q = e.target.closest("[data-quick]");
  if (q) { e.stopPropagation(); quickAdd(q.dataset.quick, q); return; }
  const c = e.target.closest(".card");
  if (c) openModal(c.dataset.id);
});

// tilt + shine
function bindTilt() {
  if (!finePointer || reduce) return;
  $$(".card").forEach((c) => {
    const inner = $(".card__inner", c);
    c.addEventListener("pointermove", (e) => {
      const r = inner.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      inner.style.transform = `rotateY(${(px - 0.5) * 12}deg) rotateX(${(0.5 - py) * 12}deg) translateZ(0)`;
      inner.style.setProperty("--mx", px * 100 + "%");
      inner.style.setProperty("--my", py * 100 + "%");
    });
    c.addEventListener("pointerleave", () => (inner.style.transform = ""));
  });
}
renderGrid();

// filters
const glider = $("#chipGlider");
function moveGlider(btn) {
  glider.style.width = btn.offsetWidth + "px";
  glider.style.transform = `translateX(${btn.offsetLeft}px)`;
}
$$("#filters .chip").forEach((b) => b.addEventListener("click", () => {
  $$("#filters .chip").forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-selected", x === b); });
  moveGlider(b);
  const f = b.dataset.filter;
  let n = 0;
  $$(".card").forEach((c) => {
    const show = f === "all" || c.dataset.cat === f || (f === "set" && c.dataset.set);
    c.classList.toggle("is-out", !show);
    c.classList.remove("enter");
    if (show) { void c.offsetWidth; c.style.animationDelay = n++ * 0.06 + "s"; c.classList.add("enter"); }
  });
}));
const placeGlider = () => moveGlider($("#filters .chip.is-active"));
addEventListener("resize", placeGlider);
document.fonts.ready.then(placeGlider);
placeGlider();

/* ---------- cart ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem("creed-cart") || "[]").filter((l) => byId(l.id) && !isLocked(byId(l.id)) && !onRequest(byId(l.id))); } catch { cart = []; }
const saveCart = () => localStorage.setItem("creed-cart", JSON.stringify(cart));

function addToCart(id, size, qty = 1) {
  const line = cart.find((l) => l.id === id && l.size === size);
  if (line) line.qty += qty; else cart.push({ id, size, qty });
  saveCart(); renderCart();
  const b = $("#cartOpen"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
}

function flyToCart(fromEl, src) {
  if (reduce || !fromEl) return;
  const a = fromEl.getBoundingClientRect(), b = $("#cartOpen").getBoundingClientRect();
  const g = document.createElement("img");
  g.src = src; g.className = "fly"; g.alt = "";
  g.style.left = a.left + a.width / 2 - 35 + "px"; g.style.top = a.top + a.height / 2 - 35 + "px";
  document.body.appendChild(g);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  g.animate([
    { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(.8) rotate(-12deg)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.2) rotate(8deg)`, opacity: 0.2 },
  ], { duration: 800, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => g.remove();
}

let preferredSize = "M";
function quickAdd(id, el) {
  const p = byId(id);
  if (isLocked(p)) return lockedToast(p);
  if (onRequest(p)) return openModal(id);
  flyToCart(el, cardFront(p));
  setTimeout(() => addToCart(id, preferredSize), reduce ? 0 : 650);
  toast(`✦ ${p.name} · talla ${preferredSize} agregada`);
}

function renderCart() {
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const total = cart.reduce((s, l) => s + l.qty * byId(l.id).price, 0);
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = money(total);
  const left = Math.max(0, CONFIG.freeShipping - total);
  $("#shipText").textContent = left ? `Te faltan ${money(left)} para envío gratis` : "✦ Tienes envío gratis";
  $("#shipBar").style.width = clamp((total / CONFIG.freeShipping) * 100, 0, 100) + "%";
  const box = $("#cartItems");
  if (!cart.length) {
    box.innerHTML = `<div class="drawer__empty"><img src="assets/isotipo.png" alt="" /><p>Tu carrito está vacío.</p><a href="#shop" class="btn btn--ghost" data-close-cart><span>Ir al shop</span></a></div>`;
    return;
  }
  box.innerHTML = cart.map((l, i) => {
    const p = byId(l.id);
    return `<div class="line-item">
      <img src="${img(p, "front")}" alt="" />
      <div><b>${p.name}</b><span class="mono muted">Talla ${l.size}</span>
        <div class="qty"><button data-dec="${i}" aria-label="Menos">−</button><span>${l.qty}</span><button data-inc="${i}" aria-label="Más">+</button></div>
      </div>
      <div class="line-item__right"><strong>${money(p.price * l.qty)}</strong><button class="rm" data-rm="${i}">Quitar</button></div>
    </div>`;
  }).join("");
}
$("#cartItems").addEventListener("click", (e) => {
  const t = e.target;
  if (t.dataset.inc) cart[t.dataset.inc].qty++;
  else if (t.dataset.dec) { const l = cart[t.dataset.dec]; l.qty--; if (l.qty < 1) cart.splice(t.dataset.dec, 1); }
  else if (t.dataset.rm) cart.splice(t.dataset.rm, 1);
  else return;
  saveCart(); renderCart();
});

const drawer = $("#drawer");
const openCart = () => { drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); document.body.classList.add("lock"); };
const closeCart = () => { drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("lock"); };
$("#cartOpen").addEventListener("click", openCart);
drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close-cart]")) closeCart(); });
$("#checkout").addEventListener("click", () => {
  if (!cart.length) return toast("Tu carrito está vacío");
  const lines = cart.map((l) => `• ${byId(l.id).name} (${l.size}) x${l.qty} — ${money(byId(l.id).price * l.qty)}`).join("\n");
  const total = cart.reduce((s, l) => s + l.qty * byId(l.id).price, 0);
  const msg = `Hola CREED ✦ quiero hacer este pedido:\n${lines}\nTotal: ${money(total)}`;
  if (CONFIG.whatsapp) window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  else toast("Pedido listo ✦ conecta tu WhatsApp en app.js para recibirlo");
});
renderCart();

/* ---------- product modal ---------- */
const modal = $("#modal");
let mState = { id: null, size: null, qty: 1, i: 0, g: [] };
function showSlide(i) {
  const g = mState.g; if (!g.length) return;
  mState.i = (i + g.length) % g.length;
  const im = $("#mImg");
  im.style.opacity = 0;
  setTimeout(() => { im.src = g[mState.i].src; im.alt = `${byId(mState.id).name} — ${g[mState.i].label}`; im.style.opacity = 1; }, 160);
  $$("#mThumbs button").forEach((b, k) => b.classList.toggle("is-active", k === mState.i));
}
function openModal(id) {
  const p = byId(id);
  if (isLocked(p)) return lockedToast(p);
  mState = { id, size: null, qty: 1, i: 0, g: gallery(p) };
  $("#mImg").src = mState.g[0].src; $("#mImg").alt = `${p.name} — ${mState.g[0].label}`;
  $("#mThumbs").innerHTML = mState.g.map((x, k) => `<button type="button" class="${k ? "" : "is-active"}" data-k="${k}" aria-label="${x.label}"><img src="${x.src}" alt="" /><span class="mono">${x.label}</span></button>`).join("");
  $("#mLine").textContent = p.line;
  $("#mName").textContent = p.name;
  $("#mPrice").innerHTML = priceHTML(p);
  $("#mSold").hidden = !onRequest(p);
  $("#mSold").innerHTML = isPre(p)
    ? "<b>Preventa abierta</b><span>Elige tu talla y apártala por WhatsApp. Te confirmamos <strong>precio, anticipo y fecha de entrega</strong>.</span>"
    : "<b>Agotada · disponible sobre pedido</b><span>Esta prenda ya se vendió. Si te interesa, elige tu talla y pídela sobre pedido a <strong>precio de reposición</strong>; te confirmamos precio y tiempo de entrega por WhatsApp.</span>";
  $("#mAdd span").textContent = isPre(p) ? "Apartar en preventa por WhatsApp" : isSoldOut(p) ? "Pedir sobre pedido por WhatsApp" : "Agregar al carrito";
  $("#mDesc").textContent = p.desc;
  const setBtn = $("#mSet");
  if (p.pair) {
    const q = byId(p.pair);
    setBtn.hidden = false;
    setBtn.dataset.id = q.id;
    setBtn.innerHTML = `<img src="${cardFront(q)}" alt="" /><span><span class="mono muted">Conjunto Training Society</span><b>Combínalo con ${q.name}</b></span><i>→</i>`;
  } else setBtn.hidden = true;
  $("#mQty").textContent = 1;
  $("#mSizes").innerHTML = SIZES.map((s) => `<button type="button" data-size="${s}" class="${s === preferredSize ? "suggest" : ""}">${s}</button>`).join("");
  modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("lock");
  setTimeout(() => $(".modal__close").focus(), 50);
}
const closeModal = () => { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); document.body.classList.remove("lock"); $("#mMedia").classList.remove("zoom"); };
modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeCart(); } });

$("#mThumbs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; e.stopPropagation(); showSlide(+b.dataset.k); });
$("#mPrev").addEventListener("click", (e) => { e.stopPropagation(); showSlide(mState.i - 1); });
$("#mNext").addEventListener("click", (e) => { e.stopPropagation(); showSlide(mState.i + 1); });
addEventListener("keydown", (e) => {
  if (!modal.classList.contains("is-open")) return;
  if (e.key === "ArrowRight") showSlide(mState.i + 1);
  if (e.key === "ArrowLeft") showSlide(mState.i - 1);
});
(function swipe() {
  let x0 = null;
  $("#mMedia").addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  $("#mMedia").addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) showSlide(mState.i + (dx < 0 ? 1 : -1));
  });
})();
const mMedia = $("#mMedia");
if (finePointer) {
  mMedia.addEventListener("pointerenter", () => mMedia.classList.add("zoom"));
  mMedia.addEventListener("pointerleave", () => mMedia.classList.remove("zoom"));
  mMedia.addEventListener("pointermove", (e) => {
    if (e.target.closest(".modal__thumbs, .modal__nav")) { mMedia.classList.remove("zoom"); return; }
    mMedia.classList.add("zoom");
    const r = mMedia.getBoundingClientRect();
    mMedia.style.setProperty("--zx", ((e.clientX - r.left) / r.width) * 100 + "%");
    mMedia.style.setProperty("--zy", ((e.clientY - r.top) / r.height) * 100 + "%");
  });
}
$("#mSizes").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  mState.size = b.dataset.size;
  $$("#mSizes button").forEach((x) => x.classList.toggle("is-on", x === b));
  $("#mSizes").classList.remove("need");
});
$("#mMinus").addEventListener("click", () => { mState.qty = Math.max(1, mState.qty - 1); $("#mQty").textContent = mState.qty; });
$("#mPlus").addEventListener("click", () => { mState.qty = Math.min(9, mState.qty + 1); $("#mQty").textContent = mState.qty; });
$("#mAdd").addEventListener("click", () => {
  if (!mState.size) {
    const s = $("#mSizes"); s.classList.remove("need"); void s.offsetWidth; s.classList.add("need");
    return toast("Elige tu talla primero");
  }
  const p = byId(mState.id);
  if (onRequest(p)) { orderOnRequest(p, mState.size, mState.qty); return toast("✦ Abriendo WhatsApp para tu pedido"); }
  flyToCart($("#mImg"), cardFront(p));
  addToCart(mState.id, mState.size, mState.qty);
  toast(`✦ ${p.name} · ${mState.size} ×${mState.qty} en tu carrito`);
  setTimeout(closeModal, 350);
});

/* ---------- esencia: spotlight + manifesto ---------- */
(function esencia() {
  const spot = $("#spot");
  const setSpot = (x, y) => { spot.style.setProperty("--sx", x + "%"); spot.style.setProperty("--sy", y + "%"); };
  spot.addEventListener("pointermove", (e) => {
    const r = spot.getBoundingClientRect();
    setSpot(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  });
  spot.dataset.cursor = "Luz";
  // en táctil la luz se mueve sola
  if (!finePointer && !reduce) {
    let t = 0;
    (function wander() { t += 0.01; setSpot(50 + Math.sin(t) * 25, 45 + Math.cos(t * 1.3) * 20); requestAnimationFrame(wander); })();
  }

  const m = $("#manifesto");
  const hl = ["piel.", "crees", "noche,", "cuarto", "sí", "mismos."];
  m.innerHTML = m.textContent.trim().split(/\s+/).map((w) => `<span class="w${hl.includes(w) ? " hl-c" : ""}">${w}</span>`).join(" ");
  const words = $$(".w", m);
  addEventListener("scroll", () => {
    const r = m.getBoundingClientRect();
    const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1);
    const n = Math.floor(p * words.length);
    words.forEach((w, i) => { w.classList.toggle("on", i < n); w.classList.toggle("hl", i < n && w.classList.contains("hl-c")); });
  }, { passive: true });

  const statObs = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    statObs.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, t0 = performance.now();
    (function step(now) {
      const p = clamp((now - t0) / 1400, 0, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }), { threshold: 0.6 });
  $$(".stat__num").forEach((s) => statObs.observe(s));
})();

/* ---------- room: horizontal scroll + lamp + hotspots ---------- */
(function room() {
  const sec = $("#room"), rail = $("#roomRail"), idx = $("#roomIdx");
  const panels = $$(".room__panel", rail);
  function update() {
    const r = sec.getBoundingClientRect();
    const total = sec.offsetHeight - innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    const dist = Math.max(0, rail.scrollWidth - innerWidth);
    rail.style.transform = `translate3d(${-p * dist}px,0,0)`;
    idx.textContent = String(Math.min(panels.length, Math.floor(p * panels.length) + 1)).padStart(2, "0");
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();

  const lamp = $("#lamp");
  lamp.addEventListener("click", () => {
    const on = lamp.getAttribute("aria-pressed") !== "true";
    lamp.setAttribute("aria-pressed", on);
    sec.classList.toggle("lights-off", !on);
    $("#lampLabel").textContent = on ? "Luz cálida" : "Luz apagada";
  });

  const tip = document.createElement("div");
  tip.className = "hotspot-tip glass";
  document.body.appendChild(tip);
  $$(".hotspot").forEach((h) => {
    const p = byId(h.dataset.product);
    h.addEventListener("pointerenter", () => {
      tip.innerHTML = isLocked(p)
        ? `<img src="${cardFront(p)}" alt="" class="censor" /><div><b>${shownName(p)}</b><span class="mono muted">${isSoon(p) ? "Próximamente" : "Aún no se revela"}</span></div>`
        : `<img src="${cardFront(p)}" alt="" /><div><b>${p.name}</b><span class="mono muted">${isSoldOut(p) ? "Sold Out · sobre pedido" : isPre(p) ? "Preventa" : money(p.price)}</span></div>`;
      const r = h.getBoundingClientRect();
      tip.style.left = Math.min(innerWidth - 230, r.right + 10) + "px";
      tip.style.top = r.top - 10 + "px";
      tip.classList.add("show");
    });
    h.addEventListener("pointerleave", () => tip.classList.remove("show"));
    h.addEventListener("click", () => { tip.classList.remove("show"); openModal(p.id); });
  });
})();

/* ---------- preventa: mensaje por WhatsApp ---------- */
(function preventa() {
  const items = [
    ...PRODUCTS.filter((p) => isPre(p)).map((p) => ({ id: p.id, name: p.name, sub: "Preventa · precio por confirmar", src: cardFront(p) })),
    ...PRODUCTS.filter((p) => !isLocked(p) && !isPre(p)).map((p) => ({ id: p.id, name: p.name, sub: `${p.line} · ${money(p.price)}`, src: cardFront(p) })),
    { id: "set", name: "Conjunto Training Society", sub: "Tank + Short", src: cardFront(byId("tank")) },
  ];
  const st = { id: items[0].id, size: null, qty: 1 };
  const box = $("#pvItems");
  box.innerHTML = items.map((x) => `<button type="button" data-id="${x.id}"><span class="pv-thumb"><img src="${x.src}" alt="" class="${x.blur ? "censor" : ""}" loading="lazy" /></span><span><b>${x.name}</b><span class="mono muted">${x.sub}</span></span></button>`).join("");
  const select = (id) => {
    if (!items.some((x) => x.id === id)) return;
    st.id = id;
    $$("#pvItems button").forEach((b) => b.classList.toggle("is-on", b.dataset.id === id));
  };
  window.pvSelect = select;
  select(st.id);
  box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) select(b.dataset.id); });
  $("#pvSizes").innerHTML = SIZES.map((s) => `<button type="button" data-size="${s}">${s}</button>`).join("");
  $("#pvSizes").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    st.size = b.dataset.size;
    $$("#pvSizes button").forEach((x) => x.classList.toggle("is-on", x === b));
    $("#pvSizes").classList.remove("need");
  });
  $("#pvMinus").addEventListener("click", () => { st.qty = Math.max(1, st.qty - 1); $("#pvQty").textContent = st.qty; });
  $("#pvPlus").addEventListener("click", () => { st.qty = Math.min(9, st.qty + 1); $("#pvQty").textContent = st.qty; });
  $("#pvForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!st.size) { const s = $("#pvSizes"); s.classList.remove("need"); void s.offsetWidth; s.classList.add("need"); return toast("Elige tu talla"); }
    const name = $("#pvName").value.trim();
    if (!name) { $("#pvName").focus(); return toast("Escribe tu nombre"); }
    const it = items.find((x) => x.id === st.id);
    const city = $("#pvCity").value.trim(), note = $("#pvNote").value.trim();
    const msg = [
      "Hola CREED ✦ Quiero apartar en preventa:",
      `• ${it.name} — talla ${st.size} x${st.qty}`,
      `Nombre: ${name}`,
      city && `Ciudad: ${city}`,
      note && `Nota: ${note}`,
      "¿Me pasan precio, anticipo y fecha de entrega?",
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    toast("✦ Abriendo WhatsApp con tu mensaje");
  });
})();

/* ---------- club: lista de correo ---------- */
(function club() {

  const form = $("#clubForm"), input = $("#clubEmail");
  if (localStorage.getItem("creed-club")) input.placeholder = "Ya estás dentro ✦";
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
      return toast("Revisa tu correo");
    }
    localStorage.setItem("creed-club", v);
    input.value = ""; input.placeholder = "Ya estás dentro ✦";
    toast("✦ Bienvenido al Creed Club");
    burst(form);
  });

  function burst(el) {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("img");
      s.src = "assets/isotipo.png"; s.alt = "";
      s.style.cssText = `position:fixed;z-index:175;width:18px;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;pointer-events:none`;
      document.body.appendChild(s);
      const a = (Math.PI * 2 * i) / 18, d = 120 + Math.random() * 120;
      s.animate([
        { transform: "translate(-50%,-50%) scale(.4) rotate(0)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => s.remove();
    }
  }
})();

/* ---------- reveal on scroll ---------- */
const revObs = new IntersectionObserver((ents) => ents.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); }
}), { threshold: 0.2 });
$$(".reveal").forEach((el) => revObs.observe(el));

/* =========================================================
   CELESTIAL — v2
   ========================================================= */

/* ---------- fotos con modelo (se detectan solas) ---------- */
(function loadLooks() {
  const probe = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(src); i.onerror = () => res(null); i.src = src; });
  Promise.all(PRODUCTS.map(async (p) => {
    if (isLocked(p)) { p.looks = []; return; }
    const found = await Promise.all(LOOK_SLOTS.map((s) => probe(lookSrc(p, s))));
    p.looks = found.filter(Boolean);
  })).then(() => {
    if (!PRODUCTS.some((p) => p.looks.length)) return;
    const active = $("#filters .chip.is-active").dataset.filter;
    renderGrid();
    if (active !== "all") $(`#filters .chip[data-filter="${active}"]`).click();
  });

})();

/* ---------- easter eggs del cuarto ---------- */
(function eggs() {
  const KEY = "creed-eggs";
  let found = [];
  try { found = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { found = []; }
  const all = $$(".egg");
  const total = all.length;
  const sync = () => {
    $("#eggCount").textContent = found.length;
    $("#eggs").classList.toggle("done", found.length >= total);
    all.forEach((e) => e.classList.toggle("is-found", found.includes(e.dataset.product)));
  };
  sync();

  const box = $("#found");
  let current = null;
  const close = () => { box.classList.remove("is-open"); box.setAttribute("aria-hidden", "true"); document.body.classList.remove("lock"); };
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close-found]")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  $("#foundView").addEventListener("click", () => { close(); openModal(current); });

  all.forEach((egg) => {
    egg.dataset.cursor = "Abrir";
    egg.addEventListener("click", () => {
      const p = byId(egg.dataset.product);
      current = p.id;
      const isNew = !found.includes(p.id);
      if (isNew) { found.push(p.id); localStorage.setItem(KEY, JSON.stringify(found)); }
      sync();
      $("#foundWhere").textContent = `✦ Estaba en ${egg.dataset.where}`;
      $("#foundImg").src = cardFront(p);
      $("#foundImg").alt = isLocked(p) ? "" : p.name;
      $("#foundImg").classList.toggle("censor", isLocked(p));
      $("#foundTitle").textContent = isLocked(p) ? (isSoon(p) ? p.name : "Prenda clasificada") : p.name;
      $("#foundView").hidden = isLocked(p);
      $("#foundCount").textContent = found.length >= total
        ? `Encontraste las ${total} prendas ocultas ✦`
        : `Prendas ocultas: ${found.length} de ${total}`;
      box.classList.remove("is-open"); void box.offsetWidth;
      box.classList.add("is-open"); box.setAttribute("aria-hidden", "false");
      document.body.classList.add("lock");
      if (isNew && found.length >= total) setTimeout(() => toast("✦ Encontraste todo lo que estaba escondido"), 600);
    });
  });
})();

/* ---------- cielo celestial: nubes oscuras, luz divina y partículas de luz ---------- */
(function heaven() {
  const c = $("#sky"), ctx = c.getContext("2d");
  let W, H, dpr, clouds = [], motes = [], trail = [];
  const mp = { x: -9999, y: -9999 };
  addEventListener("pointermove", (e) => {
    mp.x = e.clientX; mp.y = e.clientY;
    if (finePointer && !reduce && Math.random() < 0.45) trail.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 0.5, vy: -(Math.random() * 0.5 + 0.15), life: 1 });
  }, { passive: true });

  // sprite de nube: muchas bolas suaves superpuestas
  function makeCloud(w, h, tone) {
    const s = document.createElement("canvas");
    s.width = w; s.height = h;
    const g = s.getContext("2d");
    const puffs = 26;
    for (let i = 0; i < puffs; i++) {
      const t = i / puffs;
      const x = w * (0.12 + 0.76 * Math.random());
      const y = h * (0.45 + 0.3 * Math.sin(t * Math.PI) * Math.random());
      const r = h * (0.18 + Math.random() * 0.3);
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(${tone},0.55)`);
      rg.addColorStop(0.6, `rgba(${tone},0.18)`);
      rg.addColorStop(1, `rgba(${tone},0)`);
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    // borde superior iluminado por la luz de arriba
    g.globalCompositeOperation = "source-atop";
    const lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, "rgba(255,244,225,0.35)");
    lg.addColorStop(0.45, "rgba(255,244,225,0)");
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    return s;
  }

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const tones = ["120,124,138", "88,92,106", "150,152,164"];
    clouds = Array.from({ length: W < 700 ? 7 : 11 }, (_, i) => {
      const w = (0.5 + Math.random() * 0.6) * Math.max(W, 900);
      const h = w * (0.22 + Math.random() * 0.1);
      const band = i % 3; // 0 abajo, 1 arriba, 2 medio
      return {
        img: makeCloud(Math.round(w / 2), Math.round(h / 2), tones[i % 3]),
        w, h,
        x: Math.random() * (W + w) - w,
        y: band === 0 ? H * (0.62 + Math.random() * 0.3) : band === 1 ? -h * 0.4 + Math.random() * H * 0.12 : H * (0.3 + Math.random() * 0.3),
        v: (0.05 + Math.random() * 0.12) * (Math.random() < 0.5 ? 1 : -1),
        d: 0.3 + Math.random() * 0.7,
        a: 0.25 + Math.random() * 0.3,
      };
    });
    motes = Array.from({ length: Math.round((W * H) / 16000) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.3 + 0.3, v: Math.random() * 0.25 + 0.05,
      t: Math.random() * Math.PI * 2, d: Math.random() * 0.8 + 0.2,
    }));
  }
  size(); addEventListener("resize", size);

  let px = 0, py = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const tx = (mp.x > -1 ? mp.x / W - 0.5 : 0) * 24, ty = (mp.y > -1 ? mp.y / H - 0.5 : 0) * 14;
    px = lerp(px, tx, 0.04); py = lerp(py, ty, 0.04);
    const sy = scrollY * 0.03;

    // nubes que se desplazan despacio
    for (const cl of clouds) {
      if (!reduce) cl.x += cl.v;
      if (cl.x > W + 40) cl.x = -cl.w; if (cl.x < -cl.w - 40) cl.x = W;
      const y = cl.y - py * cl.d - (sy * cl.d) % (H * 0.2);
      ctx.globalAlpha = cl.a;
      ctx.drawImage(cl.img, cl.x - px * cl.d, y, cl.w, cl.h);
    }
    ctx.globalAlpha = 1;

    // partículas de luz que suben lentamente (como polvo en un rayo de luz)
    for (const m of motes) {
      if (!reduce) { m.y -= m.v; m.t += 0.02; m.x += Math.sin(m.t) * 0.15; }
      if (m.y < -5) { m.y = H + 5; m.x = Math.random() * W; }
      const x = m.x - px * m.d, a = 0.25 + Math.sin(m.t) * 0.2 + m.d * 0.25;
      ctx.fillStyle = `rgba(255,240,215,${clamp(a, 0.05, 0.8)})`;
      ctx.beginPath(); ctx.arc(x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
    }

    // luz cálida siguiendo al cursor
    if (finePointer && mp.x > -1) {
      const rg = ctx.createRadialGradient(mp.x, mp.y, 0, mp.x, mp.y, 220);
      rg.addColorStop(0, "rgba(255,240,215,0.07)"); rg.addColorStop(1, "rgba(255,240,215,0)");
      ctx.fillStyle = rg; ctx.fillRect(mp.x - 220, mp.y - 220, 440, 440);
    }
    trail = trail.filter((p) => p.life > 0);
    for (const p of trail) {
      p.x += p.vx; p.y += p.vy; p.life -= 0.022;
      ctx.fillStyle = `rgba(255,240,215,${p.life * 0.75})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.3 * p.life + 0.3, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* ---------- conjunto: saltar a la otra prenda ---------- */
$("#mSet").addEventListener("click", (e) => { e.stopPropagation(); openModal(e.currentTarget.dataset.id); });

/* ---------- app instalable (solo en el sitio publicado con https) ---------- */
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
