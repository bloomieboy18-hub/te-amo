const DESTINATARIO = "bemy, el amor de mi vida";
const FIRMA = "rami, el amor de tu vida"; 

const CUPONES = [
  { tipo: "razon", texto: "porque sos tan tierna cuando te hacés la mala." },
  { tipo: "razon", texto: "porque con vos hasta lo más simple se siente especial." },
  { tipo: "razon", texto: "porque me das paz." },
  { tipo: "razon", texto: "porque me entendés incluso cuando yo no lo hago." },
  { tipo: "razon", texto: "porque este primer mes fue lo más lindo del mundo." },
  { tipo: "razon", texto: "porque quiero seguir a tu lado sin importar qué." },
  { tipo: "cancion", texto: "perfecta", artista: "rusherking, dread mar i", link: "https://music.youtube.com/watch?v=5sT0Jndr1oU&si=baK-2-vj6msrTBDV&drli=1" },
  { tipo: "cancion", texto: "quizás, porque", artista: "sui generis", link: "https://music.youtube.com/watch?v=MfR57pDvS_k&si=Y5vFlw7EwG3EI6Xg&drli=1" },
  { tipo: "cancion", texto: "alma dinamita", artista: "wos", link: "https://music.youtube.com/watch?v=c3aN6Tv4WLA&si=Xxr1OJysJYOB5aoH&drli=1" }
];

const PALETA = {
  K: "#2b1442", P: "#ff5fa8", D: "#c2307a", W: "#ffffff",
  Y: "#ffd23f", O: "#e0a800", B: "#8a5a3b", L: "#e6c29a",
  E: "#1a0b33", N: "#3a1d2e"
};

const SPRITES = {
  tapa: [
    "................",
    "..KKKKKKKKKKKK..",
    ".KPPPPPYYPPPPPK.",
    ".KPWPPPYYPPPPPK.",
    ".KDDDDDYYDDDDDK."
  ],
  cuerpo: [
    "..KKKKKKKKKKKK..",
    "..KPPPPYYPPPPK..",
    "..KPPPPYYPPPPK..",
    "..KPPPPYYPPPPK..",
    "..KPPPPYYPPPPK..",
    "..KDDDDYYDDDDK..",
    "..KDDDDYYDDDDK..",
    "..KKKKKKKKKKKK..",
    "................"
  ],
  corazon: [".KK.KK.", "KPPKPPK", "KPWPPPK", ".KPPPK.", "..KPK..", "...K..."],
  estrella: ["...K...", "..KYK..", "KKKYKKK", "KYYYYYK", ".KYYYK.", ".KYKYK.", "..K.K.."],
  nutria: [
    "................",
    "...KK......KK...",
    "..KBBK....KBBK..",
    "..KBBKKKKKKBBK..",
    ".KBBBBBBBBBBBBK.",
    ".KBBEBBBBBBEBBK.",
    ".KBBBBLLLLLLBBK.",
    ".KBBLLLNNLLLBBK.",
    ".KBBLLLLLLLLBBK.",
    "..KBBLLKKLLBBK..",
    "...KBBBBBBBBK...",
    "....KKKKKKKK....",
    "..KBBLLLLLLBBK..",
    "..KBBLLLLLLBBK..",
    "..KKKKKKKKKKKK.."
  ]
};

const el = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const estado = {
  restantes: [],
  abiertos: [],
  activo: -1,
  ctxAudio: null,
  timerTapa: null,
  timerFinal: null,
  timerMaquina: null
};

function renderSprite(filas, escala) {
  const alto = filas.length;
  const ancho = filas[0].length;
  let rects = "";

  for (let y = 0; y < alto; y++) {
    const fila = filas[y];
    for (let x = 0; x < ancho; x++) {
      const color = PALETA[fila[x]];
      if (color) {
        rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`;
      }
    }
  }

  return `<svg viewBox="0 0 ${ancho} ${alto}" width="${ancho * escala}" height="${alto * escala}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

function asegurarAudio() {
  try {
    if (!estado.ctxAudio) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      estado.ctxAudio = new AudioCtx();
    }
    if (estado.ctxAudio.state === "suspended") {
      estado.ctxAudio.resume();
    }
    return estado.ctxAudio;
  } catch {
    return null;
  }
}

function nota(ctx, freq, inicio, duracion, gan = 0.06) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gan, inicio);
  gain.gain.exponentialRampToValueAtTime(0.001, inicio + duracion);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(inicio);
  osc.stop(inicio + duracion + 0.02);
}

function sonarCupón() {
  const ctx = asegurarAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  nota(ctx, 784, t, 0.08, 0.055);
  nota(ctx, 1175, t + 0.08, 0.12, 0.055);
}

function sonarFanfarria() {
  const ctx = asegurarAudio();
  if (!ctx) return;
  const partitura = [
    [523.25, 0.16], [659.25, 0.16], [783.99, 0.16], [1046.5, 0.32],
    [783.99, 0.16], [880, 0.16], [1046.5, 0.32], [880, 0.16],
    [783.99, 0.16], [659.25, 0.16], [783.99, 0.32], [587.33, 0.16],
    [659.25, 0.16], [523.25, 0.6]
  ];
  let t = ctx.currentTime + 0.05;
  for (const [freq, dur] of partitura) {
    nota(ctx, freq, t, dur * 0.9, 0.065);
    t += dur;
  }
}

function escribirDialogo(titulo, texto, subtexto = "", instantaneo = false) {
  clearInterval(estado.timerMaquina);
  el("titulo-dialogo").textContent = titulo;
  el("subtexto").textContent = subtexto;
  el("lector").textContent = `${titulo}. ${texto} ${subtexto}`.trim();

  const destino = el("texto-dialogo");
  destino.textContent = "";

  if (instantaneo || reduceMotion) {
    destino.textContent = texto;
    return;
  }

  let i = 0;
  estado.timerMaquina = setInterval(() => {
    i += 1;
    destino.textContent = texto.slice(0, i);
    if (i >= texto.length) clearInterval(estado.timerMaquina);
  }, 20);
}

function esUrlSegura(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function mostrarCupon(cupon, indiceSlot = -1, instantaneo = false) {
  estado.activo = indiceSlot;
  const esCancion = cupon.tipo === "cancion";
  const prefijo = esCancion ? "♪ " : "";
  escribirDialogo(
    esCancion ? "¡Cupón de canción!" : "¡Cupón de razón!",
    prefijo + cupon.texto,
    cupon.artista || "",
    instantaneo
  );

  const enlace = el("enlace");
  if (esUrlSegura(cupon.link)) {
    enlace.href = cupon.link;
    enlace.hidden = false;
  } else {
    enlace.removeAttribute("href");
    enlace.hidden = true;
  }

  const slots = el("casilleros").children;
  for (let i = 0; i < slots.length; i++) {
    slots[i].classList.toggle("activo", i === indiceSlot);
  }
}

function soltarCorazones() {
  const zona = el("chispas");
  zona.replaceChildren();
  for (let i = 0; i < 4; i++) {
    const item = document.createElement("span");
    item.className = "corazon";
    item.style.left = `${18 + Math.random() * 56}%`;
    item.style.animationDelay = `${i * 0.08}s`;
    item.innerHTML = renderSprite(SPRITES.corazon, 3);
    zona.appendChild(item);
  }
}

function actualizarProgreso() {
  const total = CUPONES.length;
  const hechos = estado.abiertos.length;
  const barra = el("barra");
  barra.replaceChildren();

  for (let i = 0; i < total; i++) {
    const seg = document.createElement("span");
    if (i < hechos) seg.className = "lleno";
    barra.appendChild(seg);
  }
  el("numero").textContent = `${hechos}/${total}`;
}

function crearInventario() {
  const cont = el("casilleros");
  cont.replaceChildren();
  CUPONES.forEach((_, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "casillero";
    btn.disabled = true;
    btn.textContent = "?";
    btn.setAttribute("aria-label", `Espacio vacío ${i + 1}`);
    cont.appendChild(btn);
  });
}

function abrirCaja() {
  if (!estado.restantes.length) return;

  sonarCupón();
  clearTimeout(estado.timerTapa);

  const caja = el("caja");
  caja.classList.add("abierta", "sacudiendo");
  setTimeout(() => caja.classList.remove("sacudiendo"), 260);

  if (estado.restantes.length > 1) {
    estado.timerTapa = setTimeout(() => caja.classList.remove("abierta"), 720);
  }

  soltarCorazones();

  const idx = Math.floor(Math.random() * estado.restantes.length);
  const [cupon] = estado.restantes.splice(idx, 1);
  const slotIdx = estado.abiertos.length;
  estado.abiertos.push(cupon);

  mostrarCupon(cupon, slotIdx, false);

  const btn = el("casilleros").children[slotIdx];
  btn.disabled = false;
  btn.className = "casillero lleno activo";
  btn.innerHTML = renderSprite(cupon.tipo === "cancion" ? SPRITES.estrella : SPRITES.corazon, 4);
  btn.setAttribute("aria-label", `${cupon.tipo === "cancion" ? "Canción" : "Razón"}: ${cupon.texto}`);
  btn.onclick = () => mostrarCupon(cupon, slotIdx, true);

  actualizarProgreso();

  if (!estado.restantes.length) {
    caja.disabled = true;
    el("indicacion").textContent = "Caja vacía";
    estado.timerFinal = setTimeout(mostrarFinal, 1500);
  }
}

function mostrarFinal() {
  el("nutria").innerHTML = renderSprite(SPRITES.nutria, 8);
  const firma = FIRMA ? ` Con amor, ${FIRMA}.` : "";
  el("texto-final").textContent =
    `Feliz primer mes, ${DESTINATARIO}. Juntaste los ${CUPONES.length} cupones. Nivel 2 en camino…${firma}`;
  el("final").hidden = false;
  el("final").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  sonarFanfarria();
}

function reiniciar() {
  clearTimeout(estado.timerTapa);
  clearTimeout(estado.timerFinal);
  clearInterval(estado.timerMaquina);

  estado.restantes = [...CUPONES];
  estado.abiertos = [];
  estado.activo = -1;

  const caja = el("caja");
  caja.classList.remove("abierta", "sacudiendo");
  caja.disabled = false;

  el("indicacion").textContent = "Tocá la caja";
  el("final").hidden = true;
  el("enlace").hidden = true;
  el("enlace").removeAttribute("href");

  crearInventario();
  actualizarProgreso();
  escribirDialogo(
    "Mensaje",
    `hay ${CUPONES.length} cupones escondidos en la caja. ¿los encontrás todos?`,
    "",
    true
  );
  window.scrollTo(0, 0);
}

el("titulo").textContent = `Para ${DESTINATARIO}`;
el("tapa").innerHTML = renderSprite(SPRITES.tapa, 8);
el("cuerpo").innerHTML = renderSprite(SPRITES.cuerpo, 8);
el("caja").addEventListener("click", abrirCaja);
el("boton-otra-vez").addEventListener("click", sonarFanfarria);
el("boton-reiniciar").addEventListener("click", reiniciar);

reiniciar();