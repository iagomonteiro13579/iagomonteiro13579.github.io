const groups = [
  ['tradicoes', 'Tradições', [[3,'Boi de Mamão'],[9,'Pau de Fita'],[1,'Renda de bilro'],[5,'Culto ao Divino Espírito Santo'],[12,'Procissão do Senhor dos Passos']]],
  ['oficios', 'Ofícios e lugares', [[8,'Oleiro'],[10,'Pescador'],[4,'Cerâmica'],[2,'Bica da Carioca'],[6,'Igreja Matriz']]]
];
const items = groups.flatMap(group => group[2]);
const byId = id => document.getElementById(id);
const modal = document.querySelector('dialog');
let current = 0;
function show(index) {
  current = (index + items.length) % items.length;
  const [id, name] = items[current];
  byId('large').src = 'img/' + id + '.webp';
  byId('large').alt = t(name);
  byId('caption').textContent = t(name);
  byId('position').textContent = (current + 1) + ' / ' + items.length;
  if (!modal.open) modal.showModal();
}
for (const [id, title, group] of groups) {
  const section = document.createElement('section');
  section.id = id;
  section.innerHTML = '<h3>' + title + '</h3><div class="grid"></div>';
  for (const item of group) {
    const button = document.createElement('button');
    button.innerHTML = '<img loading="lazy" alt="" src="img/' + item[0] + '.webp"><span>' + item[1] + '</span>';
    button.onclick = () => show(items.indexOf(item));
    section.lastElementChild.append(button);
  }
  byId('colecoes').append(section);
}

byId('close').onclick = () => modal.close();
byId('prev').onclick = () => show(current - 1);
byId('next').onclick = () => show(current + 1);
modal.onkeydown = e => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
};
const toggle = document.querySelector('.menu-toggle');
function menu(open) {
  byId('nav').classList.toggle('is-open',open);
  toggle.setAttribute('aria-expanded',String(open));
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
byId('nav').onclick = () => menu(false);
function active() {
  for (const a of byId('nav').children) {
    if (a.hash === (location.hash || '#inicio')) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', active);
active();

const words = {
  "Início": {
    "en": "Home",
    "es": "Inicio"
  },
  "Sobre": {
    "en": "About",
    "es": "Acerca de"
  },
  "Coleções Culturais": {
    "en": "Cultural Collections",
    "es": "Colecciones culturales"
  },
  "Acervo": {
    "en": "Collection",
    "es": "Colección"
  },
  "Nossos Videos": {
    "en": "Our Videos",
    "es": "Nuestros videos"
  },
  "Menu": {
    "en": "Menu",
    "es": "Menú"
  },
  "Ir para o conteúdo": {
    "en": "Skip to content",
    "es": "Ir al contenido"
  },
  "Bem-vindo ao Museu Histórico de São José": {
    "en": "Welcome to Museu Histórico de São José",
    "es": "Bienvenido al Museu Histórico de São José"
  },
  "Descubra a história e a cultura de São José em um espaço dedicado à memória, à educação e à valorização das nossas raízes. Explore exposições, participe de eventos e viva experiências únicas que conectam passado, presente e futuro da nossa cidade.": {
    "en": "Discover the history and culture of São José in a place devoted to memory, education, and appreciation of our roots. Explore exhibitions, take part in events, and enjoy experiences connecting our city's past, present, and future.",
    "es": "Descubra la historia y la cultura de São José en un espacio dedicado a la memoria, la educación y la valoración de nuestras raíces. Recorra exposiciones, participe en actividades y viva experiencias que conectan el pasado, el presente y el futuro de nuestra ciudad."
  },
  "Ver vídeo introdutório": {
    "en": "Watch introductory video",
    "es": "Ver video de introducción"
  },
  "Pausar vídeo": {
    "en": "Pause video",
    "es": "Pausar video"
  },
  "Conheça o nosso Museu!": {
    "en": "Discover our museum!",
    "es": "¡Conozca nuestro museo!"
  },
  "Artefatos Históricos": {
    "en": "Historical artifacts",
    "es": "Objetos históricos"
  },
  "Anterior": {
    "en": "Previous",
    "es": "Anterior"
  },
  "Próximo": {
    "en": "Next",
    "es": "Siguiente"
  },
  "Fechar": {
    "en": "Close",
    "es": "Cerrar"
  },
  "do museu": {
    "en": "of the museum",
    "es": "del museo"
  },
  "Nossas Redes": {
    "en": "Social media",
    "es": "Redes sociales"
  },
  "Voltar": {
    "en": "Back",
    "es": "Volver"
  },
  "Idioma": {
    "en": "Language",
    "es": "Idioma"
  },
  "Portfólio de Iago ↗": {
    "en": "Iago’s portfolio ↗",
    "es": "Portafolio de Iago ↗"
  },
  "Menu ☰": {
    "en": "Menu ☰",
    "es": "Menú ☰"
  },
  "Explorar o acervo": {
    "en": "Explore the collection",
    "es": "Explorar la colección"
  },
  "Sala 01 · 10 peças": {
    "en": "Room 01 · 10 objects",
    "es": "Sala 01 · 10 piezas"
  },
  "Acervo do museu": {
    "en": "Museum collection",
    "es": "Colección del museo"
  },
  "Tradições": {
    "en": "Traditions",
    "es": "Tradiciones"
  },
  "Ofícios e lugares": {
    "en": "Trades and places",
    "es": "Oficios y lugares"
  },
  "Boi de Mamão": {
    "en": "Boi de Mamão",
    "es": "Boi de Mamão"
  },
  "Pau de Fita": {
    "en": "Ribbon dance",
    "es": "Baile de cintas"
  },
  "Renda de bilro": {
    "en": "Bobbin lace",
    "es": "Encaje de bolillos"
  },
  "Culto ao Divino Espírito Santo": {
    "en": "Devotion to the Holy Spirit",
    "es": "Devoción al Divino Espíritu Santo"
  },
  "Procissão do Senhor dos Passos": {
    "en": "Senhor dos Passos procession",
    "es": "Procesión del Senhor dos Passos"
  },
  "Oleiro": {
    "en": "Potter",
    "es": "Alfarero"
  },
  "Pescador": {
    "en": "Fisherman",
    "es": "Pescador"
  },
  "Cerâmica": {
    "en": "Ceramics",
    "es": "Cerámica"
  },
  "Bica da Carioca": {
    "en": "Bica da Carioca fountain",
    "es": "Fuente Bica da Carioca"
  },
  "Igreja Matriz": {
    "en": "Parish church",
    "es": "Iglesia matriz"
  },
  "Projeto em equipe · Participação de Iago Monteiro": {
    "en": "Team project · Iago Monteiro contributed",
    "es": "Proyecto en equipo · Con la participación de Iago Monteiro"
  },
  "Voltar ao início ↑": {
    "en": "Back to top ↑",
    "es": "Volver al inicio ↑"
  },
  "Fechar ×": {
    "en": "Close ×",
    "es": "Cerrar ×"
  },
  "Próxima": {
    "en": "Next",
    "es": "Siguiente"
  },
  "Da roda do oleiro à dança do pau de fita, conheça a história de São José pelas mãos de quem recriou o cotidiano da cidade em miniatura.": {
    "en": "From the potter’s wheel to the ribbon dance, discover the history of São José through the work of artists who recreated daily life in miniature.",
    "es": "De la rueda del alfarero al baile de cintas, descubra la historia de São José a través de quienes recrearon en miniatura la vida cotidiana de la ciudad."
  }
};
const picker = document.querySelector('.language-picker');
const panel = byId('languages');
const choices = [...panel.querySelectorAll('[data-locale]')];
let locale = 'pt';
const hero = document.querySelector('.hero-video');
const play = document.querySelector('.hero-play');
const film = byId('film');
const intro = film.querySelector('video');
const t = text => words[text]?.[locale] || text;
const labels = [...document.querySelectorAll('[aria-label]')].map(el => [el, el.getAttribute('aria-label')]);
const nodes = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode;
  if (words[node.data.trim()]) nodes.push([node, node.data]);
}
function playback() {
  play.textContent = hero.paused ? '▷' : 'Ⅱ';
  play.setAttribute('aria-label', t(hero.paused ? 'Reproduzir vídeo' : 'Pausar vídeo'));
}
hero.onpause = hero.onplay = playback;
play.onclick = () => hero.paused ? hero.play().catch(playback) : hero.pause();
let resume;
document.querySelectorAll('.intro').forEach(button => button.onclick = () => {
  resume = !hero.paused;
  hero.pause();
  film.showModal();
  intro.play().catch(() => {});
});
byId('dismiss').onclick = () => film.close();
film.onclose = () => {
  intro.pause();
  if (resume) hero.play().catch(playback);
};
let slide = 0;
const dots = items.map((item,i) => {
  const dot = document.createElement('button');
  dot.onclick = () => changeSlide(i);
  byId('dots').append(dot);
  return dot;
});
function changeSlide(index) {
  slide = (index + items.length) % items.length;
  const [id, label] = items[slide];
  byId('slide').src = 'img/' + id + '.webp';
  byId('legend').textContent = t(label) + ' ↗';
  dots.forEach((dot,i) => {
    dot.setAttribute('aria-pressed',String(slide === i));
    dot.setAttribute('aria-label',t(items[i][1]));
  });
}
byId('back').onclick = () => changeSlide(slide-1);
byId('forward').onclick = () => changeSlide(slide+1);
byId('start').onclick = () => show(slide);
function translate(){
  const lang = locale;
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  document.title = 'Museu Histórico de São José | ' + t('Projeto em equipe · Participação de Iago Monteiro');
  for(const [node, original] of nodes) node.data = original.replace(original.trim(), t(original.trim()));
  for(const [el, label] of labels) el.setAttribute('aria-label', t(label));
  const title = lang === 'en' ? 'Language' : 'Idioma';
  const selected = choices.find(button => button.dataset.locale === lang);
  byId('lang-title').textContent = title;
  picker.setAttribute('aria-label', title + ', ' + selected.textContent);
  choices.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
  document.querySelector('.lang-full').textContent = selected.textContent;
  document.querySelector('.lang-short').textContent = lang.toUpperCase();
  playback();
  changeSlide(slide);
}
try {
  const lang = localStorage.getItem('museu-language');
  if (['en','es'].includes(lang)) locale = lang;
} catch {}
function setPicker(open, restoreFocus = false) {
  panel.hidden = !open;
  picker.setAttribute('aria-expanded', String(open));
  if (open) {
    menu(false);
    panel.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  } else if (restoreFocus) {
    picker.focus({preventScroll:true});
  }
}
picker.onclick = () => setPicker(panel.hidden);
byId('lang-close').onclick = () => setPicker(false, true);
choices.forEach(button => {
  button.onclick = () => {
    locale = button.dataset.locale;
    translate();
    try { localStorage.setItem('museu-language', locale); } catch {}
    setPicker(false, true);
  };
});
const control = picker.parentElement;
control.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    setPicker(false, true);
    return;
  }
  if (!['ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
  event.preventDefault();
  if (panel.hidden) return setPicker(true);
  const index = choices.indexOf(document.activeElement);
  const last = choices.length - 1;
  const next = {Home:0, End:last, ArrowUp:index <= 0 ? last : index - 1,
    ArrowDown:index === last ? 0 : index + 1};
  choices[next[event.key]].focus();
});
function dismissPicker(event) {
  if (!panel.hidden && !control.contains(event.target)) setPicker(false);
}
document.addEventListener('pointerdown', dismissPicker);
document.addEventListener('focusin', dismissPicker);
translate();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) hero.play().catch(playback);
