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
  byId('large').alt = name;
  byId('caption').textContent = name;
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
byId('start').onclick = () => show(0);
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
