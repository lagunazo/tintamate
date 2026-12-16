/* Tinta Mate · interacción y animaciones (sin librerías) */
(() => {
  "use strict";

  /* ---------- CONFIGURACIÓN ----------
     Para que el formulario envíe los mensajes por correo sin abrir el programa de correo del visitante,
     crear un formulario gratuito en https://formspree.io y pegar acá su dirección (https://formspree.io/f/xxxxxx).
     Si queda vacío, el botón abre un correo ya redactado dirigido a EMAIL. */
  const FORM_ENDPOINT = "https://formspree.io/f/xvzwbeal";
  // El correo se arma acá y no figura entero en el HTML: los robots que juntan direcciones para spam no lo leen.
  const EMAIL = ["info", "tintamate.com"].join("@");

  /* ---------- seguridad ----------
     1. Anti-encuadre: una página de phishing no puede mostrar el sitio dentro de un iframe propio
        (GitHub Pages no deja enviar la cabecera frame-ancestors, así que se resuelve acá).
     2. Correo: se completa el enlace marcado con data-correo. */
  if (window.top !== window.self) {
    try { window.top.location.replace(window.self.location.href); }
    catch { document.documentElement.style.display = "none"; }
  }
  // WhatsApp: el número también se arma acá, para que los robots no lo lean en el HTML.
  const WHATSAPP = ["54", "9", "2241", "569741"].join("");
  const saludo = encodeURIComponent("Hola, vi la web de Tinta Mate y quiero consultar por mi libro.");
  document.querySelectorAll("[data-wa]").forEach(a => { a.href = `https://wa.me/${WHATSAPP}?text=${saludo}`; });
  document.querySelectorAll("[data-correo]").forEach(a => { a.href = "mailto:" + EMAIL; a.textContent = EMAIL; });

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- datos ---------- */
  const T = "assets/img/tapas/";
  // abanico del inicio, de izquierda a derecha (la del medio queda adelante)
  const ABANICO = [
    ["arborea", "Arbórea", "Marcelo Mario Cámpora"],
    ["fain", "Constelaciones transindividuales", "Dr. Eduardo Fain"],
    ["jair", "La evolución del liderazgo", "Jair Arango Galindo"],
    ["caos", "El regalo del caos", "Erna Florencia Pauler"],
    ["leo", "Deja de intentar ser alguien", "Leo Gimenez"],
    ["alcohol", "Deja el alcohol y vuélvete poderoso", "Inés Díaz"],
    ["valbuena", "La brújula laboral", "Carlos V. Balaguer"],
    ["caballeros", "La Orden de los Caballeros de San Antonio", "Regis Splendor"],
    ["ofelia", "Cambia tu pasado", "Ofelia Martínez"]
  ];
  const CINTA = ["leo", "valbuena", "caballeros", "jair", "fain", "juanita", "arborea", "alma", "plagas", "tierrabrava",
    "ofelia", "bohorquez", "maison", "moreno", "olmedo", "rickelvis", "ciro", "buteler", "balderas", "camino"];

  const M = "assets/img/mesas/";
  // una imagen con «/» se toma desde assets/img/ (por ejemplo, casos/…)
  const TRABAJOS = [
    ["ta_leo", "tapas", "Deja de intentar ser alguien", "Leo Gimenez · Crónica autobiográfica · tapa, lomo y contratapa para Amazon KDP 6×9"],
    ["dw_pospandemia", "interior", "El trabajo en la pospandemia", "Pablo Maison · Trabajo y empresa · edición impresa y ebook"],
    ["ta_14", "tapas", "La evolución del liderazgo · Deja el alcohol y vuélvete poderoso", "Jair Arango Galindo · Inés Díaz · portadas y contraportadas"],
    ["dw_leo", "interior", "Deja de intentar ser alguien", "Interior: aperturas de parte y texto corrido"],
    ["kdev_juanita", "kindle", "Juanita en el cosmos", "Davinia Hatchuell · cuento infantil · ebook"],
    ["dw_atencion", "interior", "Atención plena para docentes", "Patricia A. Jennings · capítulos, recuadros e infografías"],
    ["ta_16", "tapas", "El regalo del caos · El camino más rápido al éxito", "Erna Florencia Pauler · Mónica Tuccella · portadas y contraportadas"],
    ["ta_arborea", "tapas", "Arbórea", "Marcelo Mario Cámpora · Ensayo · tapa, lomo y contratapa A5"],
    ["dw_aduanas", "interior", "Manual de Aduanas", "Texto técnico · mapas, cuadros y ejercicios"],
    ["ta_17", "tapas", "Crea tu proyecto de vida · Constelaciones transindividuales", "Sonia Martín · Dr. Eduardo Fain · portadas y contraportadas"],
    ["kdev_fain", "kindle", "Constelaciones transindividuales", "Dr. Eduardo Fain · ebook para Kindle"],
    ["dw_isiah", "interior", "Los cuentos de Isiah: Lila, la ballena de las estrellas", "Yamila Rosenbaum · álbum ilustrado apaisado"],
    ["ta_juanita", "tapas", "Juanita en el cosmos", "Davinia Hatchuell · 2.ª edición, tapa dura y tapa blanda"],
    ["ta_plagas", "tapas", "Plagas sin miedo", "AiAgro Tech · Manual técnico · tapa blanda y tapa dura 6×9"],
    ["dw_21dias", "interior", "21 días para sentirte increíble en tu propia piel", "TICA · semanas, rutinas y diario de logros"],
    ["kdev_leo", "kindle", "Deja de intentar ser alguien", "Leo Gimenez · ebook para Kindle"],
    ["ta_cambia", "tapas", "Cambia tu pasado", "Ofelia Martínez · Desarrollo personal · tapa blanda 6×9"],
    ["kdev_plagas", "kindle", "Plagas sin miedo", "AiAgro Tech · ebook para Kindle"]
  ];
  const CAT = { tapas: "Portada", interior: "Interior", kindle: "Kindle" };
  // lo que se ve en «Todos» antes de tocar «Ver los N trabajos»: 3 portadas, 3 interiores y 3 Kindle,
  // de libros que no están ya en los casos. El resto aparece con el botón o con los filtros.
  const DESTACADOS = new Set(["ta_leo", "ta_14", "ta_arborea", "dw_atencion", "dw_aduanas", "dw_isiah",
    "kdev_juanita", "kdev_fain", "kdev_plagas"]);

  /* ---------- aparición al bajar ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: .15, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach(el => io.observe(el));

  /* ---------- menú ---------- */
  const nav = $("#nav"), burger = $("#burger");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open);
  });
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", false); }));

  // sección activa en el menú
  const links = $$('#navLinks a:not(.rail__cta)');
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(a => { const s = $(a.getAttribute("href")); if (s) secIO.observe(s); });

  /* ---------- inicio: el título se corrige en vivo y se abre el abanico ---------- */
  const hb = $("#inicio"), fan = $("#fan"), label = $("#fanLabel");
  const mid = (ABANICO.length - 1) / 2;
  ABANICO.forEach(([k, t, a], n) => {
    const i = n - mid;
    const c = document.createElement("a");
    c.className = "fan__card"; c.href = "#trabajos";
    c.style.setProperty("--i", i);
    c.style.setProperty("--n", n);
    c.style.setProperty("--d", Math.abs(i));
    c.style.setProperty("--z", 20 - Math.abs(i));
    c.setAttribute("aria-label", t + ", de " + a);
    c.innerHTML = `<img src="${T + k}.webp" alt=""><span class="fan__ms"></span>`;
    const show = () => {
      label.innerHTML = `<i>${t}</i> · ${a}`;
      label.style.left = c.getBoundingClientRect().left + c.offsetWidth / 2 - fan.getBoundingClientRect().left + "px";
      label.style.bottom = (c.getBoundingClientRect().height + 60) + "px";
      label.classList.add("is-on");
    };
    const hide = () => label.classList.remove("is-on");
    c.addEventListener("mouseenter", show); c.addEventListener("focus", show);
    c.addEventListener("mouseleave", hide); c.addEventListener("blur", hide);
    fan.append(c);
  });
  const startHero = () => {
    const at = (ms, fn) => setTimeout(fn, reduce ? 0 : ms);
    // entra el título; las hojas del manuscrito se abren en abanico y se vuelven tapas
    at(250, () => hb.classList.add("is-set"));
    at(900, () => hb.classList.add("is-open"));
    at(2600, () => { hb.classList.add("is-bound"); setTimeout(() => hb.classList.add("is-moving"), 1900); });
  };
  // el abanico se abre al bajar y se inclina con el mouse
  const setOpen = () => fan.style.setProperty("--open", ((innerWidth < 560 ? 11 : 8) + Math.min(6, scrollY / 60)) + "deg");
  setOpen();
  addEventListener("scroll", setOpen, { passive: true });
  addEventListener("resize", setOpen);
  if (fine && !reduce) hb.addEventListener("mousemove", e => {
    fan.style.setProperty("--tilt", ((e.clientX / innerWidth - .5) * 6) + "deg");
  });

  /* ---------- entrada: cae una gota; después arranca el inicio ---------- */
  const loader = $("#loader");
  const ready = () => { document.body.classList.add("is-ready"); startHero(); };
  if (reduce || sessionStorage.getItem("tm-visto")) {
    loader.remove(); ready();
  } else {
    document.body.classList.add("is-loading");
    setTimeout(() => {
      loader.classList.add("is-out");
      document.body.classList.remove("is-loading");
      ready();
      sessionStorage.setItem("tm-visto", "1");
      setTimeout(() => loader.remove(), 900);
    }, 1900);
  }

  /* ---------- cinta de portadas (velocidad según el scroll) ---------- */
  const fill = (track, list) => {
    const html = list.map(k => `<div class="marquee__item"><img src="${T + k}.webp" alt="" loading="lazy" decoding="async"></div>`).join("");
    track.innerHTML = html + html;
  };
  const half = Math.ceil(CINTA.length / 2);
  fill($("#track1"), CINTA.slice(0, half).concat(CINTA.slice(0, half)));
  fill($("#track2"), CINTA.slice(half).concat(CINTA.slice(half)));
  const marquees = $$(".marquee").map(m => ({ el: $(".marquee__track", m), speed: parseFloat(m.dataset.speed), x: 0, hover: false, m }));
  marquees.forEach(q => { q.m.addEventListener("mouseenter", () => q.hover = true); q.m.addEventListener("mouseleave", () => q.hover = false); });

  /* ---------- scroll: barra, menú, línea del proceso, botón flotante ---------- */
  const bar = $("#progress"), fab = $("#fab"), steps = $("#steps"), path = $("#stepsPath"), stepEls = $$(".step");
  let lastY = scrollY, vel = 0;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    nav.classList.toggle("is-solid", y > 40);
    fab.classList.toggle("is-on", y > innerHeight * .9 && y < h - 900);
    const r = steps.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
    path.style.setProperty("--draw", 1000 - p * 1000);
    stepEls.forEach(s => {
      const sr = s.getBoundingClientRect();
      s.classList.toggle("is-lit", sr.top < innerHeight * .6);
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const tick = () => {
    const y = scrollY;
    vel += ((y - lastY) - vel) * .1; lastY = y;
    marquees.forEach(q => {
      const w = q.el.scrollWidth / 2;
      const boost = 1 + Math.min(8, Math.abs(vel) * .25);
      q.x -= q.hover ? q.speed * .15 : q.speed * boost;
      if (q.x <= -w) q.x += w;
      if (q.x > 0) q.x -= w;
      q.el.style.transform = `translate3d(${q.x}px,0,0)`;
    });
    requestAnimationFrame(tick);
  };
  if (!reduce) requestAnimationFrame(tick);

  /* ---------- casos: el interior y la tapa se mueven a distinto ritmo ---------- */
  if (!reduce) {
    $$(".caso__media").forEach(caso => {
      const par = () => {
        const r = caso.getBoundingClientRect();
        const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        if (Math.abs(k) > 1.5) return;
        caso.style.setProperty("--py1", (k * -40) + "px");
        caso.style.setProperty("--py2", (k * 50) + "px");
        caso.style.setProperty("--ry", (k * 14) + "deg");
      };
      addEventListener("scroll", par, { passive: true }); par();
    });
  }

  /* ---------- casos: el libro pasa sus páginas solo ----------
     Cada <figure class="flip"> trae data-base (ruta + «p»), data-pad (cifras del número)
     y data-spreads («2,3;6,7;…»). */
  const libro = flip => {
    let base = flip.dataset.base, pad = +flip.dataset.pad || 2;
    const leer = txt => txt.split(";").map(s => s.split(",").map(Number));
    let S = leer(flip.dataset.spreads), gen = 0, giro = 0;
    const url = n => base + String(n).padStart(pad, "0") + ".webp";
    const L = $(".flip__book > .flip__page--l img", flip), R = $(".flip__book > .flip__page--r img", flip);
    const front = $(".flip__face--front img", flip), back = $(".flip__face--back img", flip);
    const folio = $(".flip__folio", flip);
    const DUR = 1500, PAUSA = 2300;
    // espera a que la imagen esté decodificada, sin quedar colgado si el navegador no responde
    const listo = im => Promise.race([im.decode ? im.decode().catch(() => {}) : null, new Promise(r => setTimeout(r, 400))]);
    let i = 0, visible = false, quieto = false, timer = 0, ocupado = false, precargado = false;
    const precargar = () => S.flat().forEach(n => { new Image().src = url(n); });
    const marcar = () => {
      flip.style.setProperty("--pos", (i / (S.length - 1) * 100) + "%");
      folio.textContent = "pp. " + S[i][0] + "–" + S[i][1];
    };
    const fundir = (despues) => {
      ocupado = true;
      flip.classList.add("is-fading");
      setTimeout(() => {
        despues(); L.src = url(S[i][0]); R.src = url(S[i][1]); marcar();
        Promise.all([listo(L), listo(R)]).then(() => { flip.classList.remove("is-fading"); ocupado = false; });
      }, reduce ? 0 : 550);
    };
    const pasar = () => {
      if (ocupado) return;
      const sig = (i + 1) % S.length;
      if (sig === 0 || reduce) { fundir(() => { i = sig; }); return; }   // al final: fundido y vuelta al principio
      ocupado = true;
      front.src = url(S[i][1]); back.src = url(S[sig][0]);
      const g = gen;
      Promise.all([listo(front), listo(back)]).then(() => {
        if (g !== gen) return;             // mientras tanto se cambió de libro
        R.src = url(S[sig][1]);           // queda debajo de la hoja que gira
        flip.style.setProperty("--dur", DUR + "ms");
        flip.classList.add("is-turning");
        i = sig; marcar();
        giro = setTimeout(() => {
          L.src = url(S[i][0]);
          listo(L).then(() => { flip.classList.remove("is-turning"); ocupado = false; });
        }, DUR);
      });
    };
    const ciclo = () => {
      clearTimeout(timer);
      if (!visible || quieto || document.hidden || reduce || flip.closest("[inert]")) return;
      timer = setTimeout(() => { pasar(); ciclo(); }, PAUSA + (ocupado ? DUR : 0));
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !precargado) { precargado = true; precargar(); }
      ciclo();
    }, { threshold: .35 }).observe(flip);
    document.addEventListener("visibilitychange", ciclo);
    flip.addEventListener("mouseenter", () => { quieto = true; ciclo(); });
    flip.addEventListener("mouseleave", () => { quieto = false; ciclo(); });
    flip.addEventListener("click", () => { pasar(); ciclo(); });
    marcar();
    // otro libro en el mismo atril (el selector de portadas); «forma» son sus variables de proporción
    flip.cambiar = (nuevaBase, nuevosPliegos, nombre, forma = {}) => {
      gen++; clearTimeout(giro); flip.classList.remove("is-turning");
      fundir(() => {
        base = nuevaBase; S = leer(nuevosPliegos); i = 0;
        Object.entries(forma).forEach(([k, v]) => flip.style.setProperty(k, v));
      });
      precargar(); ciclo();
      $(".flip__book", flip).setAttribute("aria-label", nombre + ": el interior pasa sus páginas");
    };
    return { ciclo };
  };
  const libros = $$(".flip").map(libro);
  /* el ebook: una sola pantalla que va cambiando (data-base + número, nombres en data-pantallas) */
  const lector = fig => {
    const nombres = fig.dataset.pantallas.split("|"), img = $(".lector__pantalla img", fig), folio = $(".flip__folio", fig);
    const url = n => fig.dataset.base + (n + 1) + ".webp";
    let i = 0, visible = false, quieto = false, timer = 0, precargado = false;
    const pasar = () => {
      i = (i + 1) % nombres.length;
      fig.classList.add("is-fading");
      setTimeout(() => {
        img.src = url(i); folio.textContent = nombres[i];
        fig.style.setProperty("--pos", (i / (nombres.length - 1) * 100) + "%");
        fig.classList.remove("is-fading");
      }, reduce ? 0 : 280);
    };
    const ciclo = () => {
      clearTimeout(timer);
      if (!visible || quieto || document.hidden || reduce || fig.closest("[inert]")) return;
      timer = setTimeout(() => { pasar(); ciclo(); }, 3200);
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !precargado) { precargado = true; nombres.forEach((_, n) => { new Image().src = url(n); }); }
      ciclo();
    }, { threshold: .35 }).observe(fig);
    document.addEventListener("visibilitychange", ciclo);
    fig.addEventListener("mouseenter", () => { quieto = true; ciclo(); });
    fig.addEventListener("mouseleave", () => { quieto = false; ciclo(); });
    fig.addEventListener("click", () => { pasar(); ciclo(); });
    return { ciclo };
  };
  const lectores = $$(".lector").map(lector);
  $$(".caso__libros").forEach(grupo => {
    const atril = $(".flip", grupo.parentElement), botones = $$(".caso__libro", grupo);
    // dos ediciones del mismo libro: cada botón muestra su vista (data-vista) y esconde la otra
    if (botones.every(b => b.dataset.vista)) {
      botones.forEach(b => b.addEventListener("click", () => botones.forEach(x => {
        x.setAttribute("aria-pressed", x === b);
        document.getElementById(x.dataset.vista).hidden = x !== b;
      })));
      return;
    }
    // con formatos distintos, el atril guarda el alto del más alto para que no salte lo de abajo
    const alto = b => { const [w, h] = (b.dataset.ar || "").split("/").map(Number); return w ? h / w : 0; };
    const mayor = Math.max(...botones.map(alto));
    botones.forEach(b => b.addEventListener("click", () => {
      if (b.getAttribute("aria-pressed") === "true") return;
      botones.forEach(x => x.setAttribute("aria-pressed", x === b));
      atril.cambiar(b.dataset.base, b.dataset.spreads, b.dataset.titulo,
        alto(b) ? { "--ar": b.dataset.ar, "--aire": (mayor - alto(b)) * 50 + "%" } : {});
    }));
  });

  /* ---------- carrusel de casos: pestañas, flechas, teclado y deslizar ---------- */
  const car = $("#mas-casos");
  if (car) {
    const track = $(".casos__track", car), slides = $$(".casos__slide", car), tabs = $$('[role="tab"]', car);
    let actual = 0;
    const ir = (n, foco) => {
      actual = (n + slides.length) % slides.length;
      track.style.transform = "translateX(" + (-100 * actual) + "%)";
      slides.forEach((s, k) => {
        const on = k === actual;
        s.toggleAttribute("inert", !on);
        if (on) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
        if (on) $$(".reveal, .split", s).forEach(e => e.classList.add("is-in"));
      });
      tabs.forEach((t, k) => {
        const on = k === actual;
        t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
        if (on && foco) t.focus();
        if (on) t.parentElement.scrollTo({ left: t.offsetLeft - tabs[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
      });
      // el libro que queda a la vista sigue hojeando; el oculto se detiene
      [...libros, ...lectores].forEach(l => l.ciclo());
    };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => ir(k));
      t.addEventListener("keydown", e => {
        if (e.key === "ArrowRight") { e.preventDefault(); ir(actual + 1, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); ir(actual - 1, true); }
      });
    });
    $$(".casos__arrow", car).forEach(b => b.addEventListener("click", () => ir(actual + +b.dataset.dir)));
    let x0 = null, y0 = 0;
    const vp = $(".casos__viewport", car);
    vp.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    vp.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) ir(actual + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    ir(0);
  }

  /* ---------- antes / después ---------- */
  const cmp = $("#compare"), range = $("#compareRange");
  const setPos = v => cmp.style.setProperty("--pos", v + "%");
  range.addEventListener("input", () => setPos(range.value));
  // pista: la barra se mueve sola la primera vez que se ve
  if (!reduce) {
    const hint = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      hint.disconnect();
      const t0 = performance.now();
      const anim = t => {
        const k = (t - t0) / 2200;
        if (k >= 1 || range.dataset.touched) { if (!range.dataset.touched) { setPos(50); range.value = 50; } return; }
        const v = 50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k);
        setPos(v); range.value = v;
        requestAnimationFrame(anim);
      };
      setTimeout(() => requestAnimationFrame(anim), 500);
    }, { threshold: .5 });
    hint.observe(cmp);
    range.addEventListener("pointerdown", () => range.dataset.touched = 1);
  }

  // cada nota ilumina su corrección en el manuscrito
  // las dos versiones deben cortar las líneas en el mismo lugar: el tramo más angosto se ensancha
  // primero las comillas sueltas (.q) y después cada tramo entero
  const antes = [...$$(".page--word .comilla", cmp), ...$$(".err", cmp)], despues = [...$$(".page--book .comilla", cmp), ...$$(".fix", cmp)];
  const ancho = el => [...el.getClientRects()].reduce((s, r) => s + r.width, 0);
  const igualar = () => antes.forEach((a, i) => {
    const d = despues[i];
    a.style.marginRight = d.style.marginRight = "";
    const dif = ancho(a) - ancho(d);
    (dif > 0 ? d : a).style.marginRight = Math.abs(dif) + "px";
  });
  document.fonts.ready.then(igualar);
  addEventListener("resize", igualar);

  const errs = $$(".err, .fix", cmp), notas = $$("#notas li");
  const hot = (n, on) => {
    errs.forEach(e => e.classList.toggle("is-hot", on && e.dataset.n === n));
    notas.forEach(l => l.classList.toggle("is-hot", on && l.dataset.n === n));
  };
  notas.forEach(l => {
    l.addEventListener("mouseenter", () => { hot(l.dataset.n, true); setPos(100); range.value = 100; range.dataset.touched = 1; });
    l.addEventListener("mouseleave", () => hot(l.dataset.n, false));
  });
  errs.forEach(e => {
    e.addEventListener("mouseenter", () => hot(e.dataset.n, true));
    e.addEventListener("mouseleave", () => hot(e.dataset.n, false));
  });

  /* ---------- galería ---------- */
  const gal = $("#gallery");
  const src = img => (img.includes("/") ? "assets/img/" : M) + img + ".webp";
  gal.innerHTML = TRABAJOS.map(([img, cat, tit, sub]) => `
    <figure class="card" data-cat="${cat}"${DESTACADOS.has(img) ? " data-top" : ""} tabindex="0" data-img="${src(img)}" data-title="${tit}" data-sub="${sub}">
      <span class="card__cat">${CAT[cat]}</span>
      <img src="${src(img)}" alt="${CAT[cat]}: ${tit}" loading="lazy" decoding="async">
      <figcaption class="card__cap"><h3>${tit}</h3><p>${sub}</p></figcaption>
    </figure>`).join("");
  const cards = $$(".card", gal);
  const masBox = $("#masBox"), mas = $("#masTrabajos");
  let filtro = "todos", abierto = false;
  const visible = c => filtro === "todos" ? abierto || c.hasAttribute("data-top") : c.dataset.cat === filtro;
  const botonMas = () => {
    masBox.hidden = filtro !== "todos";
    mas.textContent = abierto ? "Ver menos" : "Ver los " + cards.length + " trabajos";
    mas.setAttribute("aria-expanded", abierto);
  };
  const mostrar = () => {
    let n = 0;
    cards.forEach(c => {
      const show = visible(c);
      c.classList.toggle("is-hidden", !show);
      if (show) { c.classList.remove("is-in"); void c.offsetWidth; c.style.setProperty("--i", n++); c.classList.add("is-in"); }
    });
    botonMas();
  };
  cards.forEach(c => c.classList.toggle("is-hidden", !visible(c)));
  botonMas();
  mas.addEventListener("click", () => {
    abierto = !abierto; mostrar();
    if (!abierto) $("#trabajos").scrollIntoView();
  });
  const cardIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.style.setProperty("--i", 0); e.target.classList.add("is-in"); cardIO.unobserve(e.target); }
  }), { threshold: .1 });
  cards.forEach(c => { c.style.opacity = reduce ? 1 : ""; cardIO.observe(c); });

  $$(".filter").forEach(b => b.addEventListener("click", () => {
    $$(".filter").forEach(x => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", x === b); });
    filtro = b.dataset.f; mostrar();
  }));

  // inclinación 3D de las tarjetas
  if (fine && !reduce) cards.forEach(c => {
    c.addEventListener("mousemove", e => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    c.addEventListener("mouseleave", () => c.style.transform = "");
  });

  // visor
  const lb = $("#lightbox");
  const openLB = c => {
    $("#lbImg").src = c.dataset.img; $("#lbImg").alt = c.dataset.title;
    $("#lbTitle").textContent = c.dataset.title; $("#lbSub").textContent = c.dataset.sub;
    $("#lbCat").textContent = CAT[c.dataset.cat];
    lb.showModal();
  };
  cards.forEach(c => {
    c.addEventListener("click", () => openLB(c));
    c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLB(c); } });
  });
  $("#lbClose").addEventListener("click", () => lb.close());
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });

  /* ---------- contadores ---------- */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, pre = el.dataset.prefix || "";
    if (reduce) { el.textContent = pre + to; return; }
    const t0 = performance.now(), dur = 1800;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + Math.round(to * ease);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$("[data-count]").forEach(el => countIO.observe(el));

  /* ---------- test: ¿qué pack necesita tu libro? ---------- */
  const qs = $$("#quiz .q"), qBar = $("#quizBar");
  let qi = 0, score = 0, correccion = "no", picks = [];
  const goQ = n => {
    qs.forEach((q, k) => { q.classList.toggle("is-on", k === n); q.classList.toggle("is-past", k < n); });
    qBar.style.width = (n / 4 * 100) + "%";
    qi = n;
  };
  qs.slice(0, 4).forEach((q, k) => $$("button", q).forEach(b => b.addEventListener("click", () => {
    $$("button", q).forEach(x => x.classList.toggle("is-picked", x === b));
    picks[k] = { v: +b.dataset.v, t: b.textContent };
    if (b.dataset.c) correccion = b.dataset.c;
    setTimeout(() => { if (k === 3) result(); else goQ(k + 1); }, 280);
  })));
  const result = () => {
    score = picks.reduce((s, p) => s + p.v, 0);
    const formato = picks[0].v, tapa = picks[1].v, pags = picks[2].v;
    let pack = "Esencial";
    if (tapa > 0 || formato >= 2 || pags >= 2) pack = "Integral";
    if (formato >= 3 || pags >= 3 || score >= 7) pack = "Premium";
    const why = {
      Esencial: "Tu libro ya tiene portada y va a un solo formato: necesitas un interior cuidado, listo para imprenta o para tiendas digitales.",
      Integral: "Interior y portada pensados juntos, en papel y en digital. Es el pack que más eligen los autores que publican por primera vez.",
      Premium: "Varios formatos (tapa dura o PDF interactivo incluidos), más páginas y un lanzamiento en regla: mockups y kit para redes, con asesoría para publicar en KDP."
    }[pack];
    const extra = correccion === "si" ? " Conviene sumar corrección de textos." : correccion === "tal vez" ? " El diagnóstico dirá si conviene sumar corrección." : "";
    $("#quizPack").textContent = pack;
    $("#quizWhy").textContent = why + extra;
    $("#quizGo").dataset.pick = pack;
    $("#quizGo").dataset.msg = "Hice el test de la web: " + picks.map(p => p.t).join(" · ") + ".";
    goQ(4);
  };
  $("#quizAgain").addEventListener("click", () => { picks = []; correccion = "no"; $$("#quiz .q button").forEach(b => b.classList.remove("is-picked")); goQ(0); });

  // los botones de los packs y del test completan el formulario
  const sel = $("#f-servicio"), msg = $("#f-mensaje");
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-pick]");
    if (!b) return;
    const p = b.dataset.pick;
    sel.value = p === "Corrección" ? "Corrección" : "Pack " + p;
    if (b.dataset.msg && !msg.value) msg.value = b.dataset.msg + " ";
  });

  /* ---------- formulario ---------- */
  const form = $("#form"), out = $("#formMsg");
  // Anti-spam: los robots completan el formulario al instante y llenan el campo trampa (_gotcha).
  // A ellos se les muestra un «enviado» falso, para que no aprendan a esquivar el filtro.
  const formAbierto = Date.now(), MIN_MS = 4000, ESPERA_MS = 60000, MAX_ENLACES = 2;
  let ultimoEnvio = 0;
  const limpiar = (v, max) => String(v || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
  const falsoOk = () => { form.classList.add("is-sent"); form.reset(); out.textContent = "Gracias. La respuesta con tu presupuesto llega muy pronto."; };
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (form._gotcha.value || Date.now() - formAbierto < MIN_MS) { falsoOk(); return; }
    if (Date.now() - ultimoEnvio < ESPERA_MS) { out.textContent = "Tu consulta ya salió. Si quieres agregar algo, espera un minuto y vuelve a enviar."; return; }
    let ok = true;
    $$("[required]", form).forEach(f => {
      const bad = !f.value.trim() || (f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
      f.closest(".field").classList.toggle("is-bad", bad);
      if (bad) ok = false;
    });
    const pag = form.paginas;
    if (pag.value.trim() && !/^\d{1,5}$/.test(pag.value.trim())) { pag.closest(".field").classList.add("is-bad"); ok = false; }
    if (!ok) { out.textContent = "Revisa los campos marcados."; return; }
    const d = {
      nombre: limpiar(form.nombre.value, 80), email: limpiar(form.email.value, 120),
      servicio: limpiar(form.servicio.value, 40), paginas: limpiar(pag.value, 5), mensaje: limpiar(form.mensaje.value, 3000)
    };
    if ((d.mensaje.match(/https?:\/\/|www\./gi) || []).length > MAX_ENLACES) {
      out.textContent = `Por seguridad, el mensaje admite hasta ${MAX_ENLACES} enlaces. Quita los demás o escríbelos sin «http».`;
      return;
    }
    ultimoEnvio = Date.now();
    const btn = $("button[type=submit] span", form);

    if (!FORM_ENDPOINT) {
      const body = `Nombre: ${d.nombre}\nCorreo: ${d.email}\nNecesito: ${d.servicio}\nPáginas aprox.: ${d.paginas || "-"}\n\n${d.mensaje}`;
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Consulta desde la web: " + d.servicio)}&body=${encodeURIComponent(body)}`;
      out.textContent = "Se abrió tu programa de correo con el mensaje listo. Solo falta enviarlo.";
      return;
    }
    // Envío clásico (no por fetch): así funciona el reCAPTCHA de Formspree, que muestra su pantalla de verificación.
    Object.entries(d).forEach(([k, v]) => { form.elements[k].value = v; });
    let asunto = form.elements._subject;
    if (!asunto) { asunto = document.createElement("input"); asunto.type = "hidden"; asunto.name = "_subject"; form.append(asunto); }
    asunto.value = "Consulta desde la web: " + d.servicio;
    form.method = "post"; form.action = FORM_ENDPOINT;
    btn.textContent = "Enviando…";
    form.submit();
  });
  // Si el visitante vuelve con «atrás», el botón recupera su texto.
  window.addEventListener("pageshow", () => { $("button[type=submit] span", form).textContent = "Enviar consulta"; });
  $$("input, textarea, select", form).forEach(f => f.addEventListener("input", () => f.closest(".field")?.classList.remove("is-bad")));

  /* ---------- motion graphics de imprenta ---------- */
  // 1. títulos que entran palabra por palabra, como líneas que se componen
  const splitWords = el => {
    let k = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const w = document.createElement("span"); w.className = "w";
            const i = document.createElement("span"); i.textContent = t; i.style.setProperty("--k", k++);
            w.append(i); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches("svg, br")) walk(n);
      });
    };
    walk(el);
    return k;
  };
  if (!reduce) $$(".sec-head h2, .caso h2, .antes h2, .contacto h2, .quiz h2").forEach(h => { h.classList.add("split"); splitWords(h); io.observe(h); });

  // 2. el manifiesto se «entinta» palabra por palabra al bajar
  const man = $(".manifiesto h2");
  if (man && !reduce) {
    man.classList.add("fill");
    const n = splitWords(man), ws = $$(".w > span", man);
    const ink = () => {
      const r = man.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (innerHeight * .55)));
      ws.forEach((w, i) => w.style.opacity = Math.min(1, Math.max(.14, p * (n + 2) - i)));
    };
    addEventListener("scroll", ink, { passive: true }); ink();
  }

  // 3. las secciones avisan cuando entran: cruces de registro, tramas que se imprimen, tildes de los packs
  const secIO2 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-on"); secIO2.unobserve(e.target); }
  }), { threshold: .18 });
  $$(".sec, .pack, .srv, .footer").forEach(el => secIO2.observe(el));
  $$(".pack").forEach(pk => $$("li", pk).forEach((li, i) => li.style.setProperty("--n", i)));

  // 4. el logo grande del pie entra letra por letra
  const big = $(".logo-big span");
  if (big && !reduce) {
    let k = 0;
    const letters = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...n.textContent].forEach(ch => { const c = document.createElement("i"); c.className = "ch"; c.textContent = ch; c.style.setProperty("--k", k++); frag.append(c); });
        n.replaceWith(frag);
      } else letters(n);
    });
    letters(big);
  }

  $("#year").textContent = new Date().getFullYear();
})();
