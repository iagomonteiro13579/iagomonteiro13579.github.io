const scenes = [
  [
    "oni",
    "Action figures",
    "Samurai Oni",
    "Máscara, armadura e pintura personalizada para a sua coleção.",
    "#pedido",
  ],
  [
    "fe",
    "Imagens religiosas",
    "Nossa Senhora Aparecida",
    "O manto em relevo destaca as flores e os detalhes da coroa.",
    "#pedido",
  ],
  [
    "onda",
    "Capas de isqueiro",
    "Capa Onda",
    "Curvas em relevo para um encaixe de bolso.",
    "#peca1",
  ],
  [
    "coral",
    "Cinzeiros",
    "Cinzeiro Coral",
    "Corpo canelado e cuba removível de aço.",
    "#peca0",
  ],
];
const find = (s) => document.querySelector(s);
const arrow =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const playIcon = (playing) =>
  playing
    ? '<svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="3"><path d="M5 2v12m6-12v12"/></svg>'
    : "▶";

export function startHome(main, items, money) {
  main.innerHTML = `
 <section class="hero" aria-label="Impressão 3D sob medida">
 <div class="backdrop">${scenes.map(([img, , title], i) => `<img class="${i === 0 ? "active" : ""}" src="${img}.webp" alt="${title}" fetchpriority="${i === 0 ? "high" : "low"}">`).join("")}</div>
 <video class="dust" preload="none" muted loop playsinline src="luz.mp4" aria-hidden="true"></video>
 <div class="intro">
 <small>Oficina de impressão 3D</small>
 <h1>Impressão 3D<br><em>sob medida</em></h1>
 <p>De peças colecionáveis a acessórios do dia a dia. Escolha um modelo ou crie o seu com a gente.</p>
 <div class="actions"><a class="btn prime" href="#colecao">Ver coleção ${arrow}</a><a class="btn" href="#pedido">Pedir orçamento</a></div>
 </div>
 <div class="controls">
 <a id="caption"></a>
 <button class="circle prev" aria-label="Cena anterior">${arrow}</button><button class="circle next" aria-label="Próxima cena">${arrow}</button>
 </div>
 </section>
 <section id="destaques" class="block">
 <small>Em destaque</small><h2>Universos <em>em 3D</em></h2>
 <div class="features">${scenes
   .map(
     ([img, category, title, copy, href], i) => `
 <a class="feature" href="${href}">
 <img loading="lazy" src="${img}.webp" alt="${title}">
 <div><span>0${i + 1} / ${title}</span><h3>${category}</h3><p>${copy}</p><strong>${i < 2 ? "Encomendar" : "Ver peça"} ${arrow}</strong></div></a>`,
   )
   .join("")}</div>
 </section>
 <section class="block" id="colecao"><small>Personalize sua peça</small><h2>Coleção <em>Númen</em></h2>
 <div class="grid">${items.map(([name, p], i) => `<a href="#peca${i}"><div class="print"><img class="photo" src="${i}.webp" alt="${name}" loading="lazy"><b>0${i + 1}</b></div><h3>${name}</h3><span>${money(p)}</span><strong>Configurar ${arrow}</strong></a>`).join("")}</div></section>
 <section id="oficina"><video muted playsinline loop preload="none" poster="studio.webp" src="oficina.mp4" aria-label="Impressão de um vaso e um cinzeiro"></video>
 <div><small>Oficina Númen</small><h2>Da ideia<br><em>à peça.</em></h2><p>Já tem um modelo 3D? Envie o arquivo STL. Se ainda está no rascunho, conte o que imaginou e indique as medidas da peça.</p><div class="actions"><a class="btn prime" href="#arquivo">Tenho um arquivo</a><a class="btn" href="#ideia">Tenho uma ideia</a></div></div>
 <button id="film" class="circle"></button></section>`;
  const hero = find(".hero"),
    dust = find(".dust"),
    film = find("#oficina video"),
    toggle = find("#film");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0,
    timer,
    paused = motion.matches,
    filmPaused = paused,
    visible = false,
    inStudio = false;
  function show(n) {
    index = (n + scenes.length) % scenes.length;
    const [, category, title, , url] = scenes[index];
    hero.querySelectorAll(".backdrop img").forEach((el, i) => {
      el.classList.toggle("active", i === index);
      el.setAttribute("aria-hidden", i !== index);
    });
    find("#caption").href = url;
    find("#caption").innerHTML = `<span>${category}</span>${title} ↗`;
  }
  function sync() {
    clearInterval(timer);
    const running = visible && !paused && !document.hidden;
    hero.classList.toggle("moving", running);
    if (running) timer = setInterval(() => show(index + 1), 8500);
    if (running) dust.play().catch(() => {});
    else dust.pause();
    if (inStudio && !filmPaused && !document.hidden)
      film.play().catch(() => {});
    else film.pause();
    toggle.innerHTML = playIcon(!filmPaused);
    toggle.setAttribute("aria-label", filmPaused ? "Reproduzir vídeo" : "Pausar vídeo");
  }
  function manual(n) {
    paused = true;
    show(n);
    sync();
  }
  find(".prev").onclick = () => manual(index - 1);
  find(".next").onclick = () => manual(index + 1);
  toggle.onclick = () => {
    filmPaused = !filmPaused;
    sync();
  };
  let x, y;
  hero.ontouchstart = (e) => {
    x = e.touches[0].clientX;
    y = e.touches[0].clientY;
  };
  hero.ontouchend = (e) => {
    let dx = x - e.changedTouches[0].clientX;
    if (
      Math.abs(dx) > 55 &&
      Math.abs(dx) > Math.abs(y - e.changedTouches[0].clientY)
    )
      manual(index + Math.sign(dx));
  };
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries)
      if (e.target === hero) visible = e.isIntersecting;
      else inStudio = e.isIntersecting;
    sync();
  });
  observer.observe(hero);
  observer.observe(film);
  const reduce = () => {
    paused = filmPaused = motion.matches;
    sync();
  };
  motion.addEventListener("change", reduce);
  document.addEventListener("visibilitychange", sync);
  show(0);
  sync();
  return () => {
    clearInterval(timer);
    observer.disconnect();
    motion.removeEventListener("change", reduce);
    document.removeEventListener("visibilitychange", sync);
  };
}
