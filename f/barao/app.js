const $=s=>document.querySelector(s), db=localStorage, lang=Number(db.baraoLang||0),locale=['pt-BR','en-US','es-ES'][lang]
document.documentElement.lang=locale
const t=s=>s.split('|')[lang]||s.split('|')[0], money=v=>v.toLocaleString(locale,{style:'currency',currency:'BRL'}), safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const texts=a=>a.map(t),[book,units,services,shop,about,account,bag,more,close,prev,next,agenda,contact]=texts(['Agende seu horário|Book an appointment|Reserva tu cita','Nossas unidades|Our locations|Nuestras sedes','Serviços|Services|Servicios','Produtos|Products|Productos','A Barão|About us|La barbería','Minha conta|My account|Mi cuenta','Sacola|Bag|Bolsa','Saiba mais|Learn more|Más información','Fechar|Close|Cerrar','Anterior|Previous|Anterior','Próximo|Next|Siguiente','Agenda|Calendar|Agenda','Contato|Contact|Contacto'])
const names=texts(['Corte clássico|Classic haircut|Corte clásico','Barba na navalha|Straight razor shave|Afeitado a navaja','Corte e barba|Haircut & beard|Corte y barba','Massagem|Massage|Masaje','Disfarce de fios brancos|Grey blending|Matizado de canas','Manicure e pedicure|Manicure & pedicure|Manicura y pedicura','Corte com máquina|Clipper cut|Corte a máquina','Pezinho|Neckline trim|Retoque de nuca','Hidratação de barba|Beard conditioning|Hidratación de barba','Lavagem e penteado|Wash & style|Lavado y peinado'])
const desc=texts(['Tesoura e pente para ajustar o caimento ao seu tipo de cabelo.|Scissor and comb work tailored to your natural texture.|Tijera y peine para realzar la textura de tu pelo.','Toalha quente, espuma e contornos precisos com a navalha.|A hot towel, warm lather and clean razor lines.|Toalla caliente, espuma y contornos precisos a navaja.','Do comprimento do cabelo ao desenho da barba, na mesma visita.|A tailored cut and a shaped beard in one visit.|Corte y perfilado de barba en una misma visita.','Massagem capilar no lavatório ou nas costas, na cadeira. Você escolhe a intensidade.|Scalp massage at the basin or back massage in the chair. Choose your pressure.|Masaje capilar en el lavacabezas o de espalda en la silla. Elige la intensidad.','Suavizamos os brancos no cabelo, barba, bigode ou sobrancelhas com acabamento natural.|Subtle blending for grey hair, beard, moustache or brows.|Matizamos las canas del pelo, barba, bigote o cejas con un acabado natural.','Corte, limpeza e acabamento sem esmalte nas mãos, nos pés ou em ambos.|Trim, clean and buff nails on hands, feet or both, without polish.|Corte, limpieza y acabado sin esmalte para manos, pies o ambos.'])
const mins=[45,30,75,30,30,60,30,15,30,30],prices=[95,65,145,60,85,90,70,30,55,45]
const icon=d=>`<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const brandMark=`<svg viewBox="0 0 60 60" fill="currentColor" aria-hidden="true"><path d="M13 6Q30 1 47 6L43 29Q30 33 17 29ZM17 32Q30 36 43 32Q60 26 57 32Q30 46 3 32Q0 26 17 32M30 45C19 36 14 59 3 44Q5 60 24 54L30 50L36 54Q55 60 57 44C46 59 41 36 30 45"/></svg>`
const logo=`<a class="logo" href="#inicio">${brandMark}BARÃO</a>`
const shopUrl='?loja'
const linkTo=id=>id==='produtos'?shopUrl:'#'+id
const links=[['servicos',services],['agenda',agenda],['produtos',shop],['casa',about],['unidades',units]],nav=links.map(([id,s])=>`<a href="${linkTo(id)}" onclick="panel.close()">${s}</a>`).join('')
const language='<forma-language></forma-language>'
const demo=t('Demonstração local · Dados e preços ilustrativos|Local demo · Sample data and prices|Demo local · Datos y precios ilustrativos')
const panel=$('dialog')
function show(title,html){
  const key=panel.open && panel.contains(document.activeElement) && document.activeElement.dataset.focus
  const top=panel.scrollTop
  panel.innerHTML=`<div class="row"><h3 tabindex="-1" id="title">${title}</h3><button aria-label="${close}" onclick="panel.close()">×</button></div>${html}`
  if(!panel.open)panel.showModal()
  const target=key && panel.querySelector(`[data-focus="${key}"]:enabled`)
  panel.scrollTop=target?top:0
  const focusTarget=target||panel.querySelector('[data-entry]')||$('#title')
  focusTarget.focus({preventScroll:true})
  if(focusTarget.id!=='title')focusTarget.scrollIntoView({block:'nearest',behavior:'instant'})
}
const menuLabel=t('Menu|Menu|Menú')
function menu(){

  show(`<span class="menu-brand">${brandMark}${menuLabel}</span>`,`<div class="menu">
    <nav aria-label="${menuLabel}">${links.map(([id,name])=>`<a href="${linkTo(id)}" onclick="panel.close()">${name}${icon('M5 12h14m-6-6 6 6-6 6')}</a>`).join('')}</nav>
    <button class="menu-account" onclick="profile()">${icon('M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0')}${account}${icon('M9 6l6 6-6 6')}</button>
    <div class="menu-bottom">
      <a href="../">← Forma</a>
      ${language}
    </div>
  </div>`)
}
const card=i=>`<button class="card" onclick="service(${i})"><span class="scene s${i}"></span><span class="cover"><strong>${names[i]}</strong><span>${desc[i]}</span><b>${more} ↗</b></span></button>`
function service(i){show(names[i],`<div class="scene s${i}"></div><p>${desc[i]}</p>${mins[i]} min · ${money(prices[i])}<button class="primary" onclick="begin(${i})">${book} ↗</button>`)}
const arrow=n=>`<button aria-label="${n<0?prev:next}">${n<0?'←':'→'}</button>`
const values=texts(['Escutar primeiro|Listening first|Escuchar primero','Tempo e precisão|Time and precision|Tiempo y precisión','Receber bem|Hospitality|Hospitalidad']),stories=texts(['Antes da tesoura, uma conversa. Como você usa o cabelo no dia a dia? O que quer manter? É por aí que começamos.|Before the scissors, a conversation. How do you wear your hair every day? What would you keep? That’s where we start.|Antes de las tijeras, una conversación. ¿Cómo llevas el pelo a diario? ¿Qué quieres mantener? Ahí empezamos.','Trabalhamos o contorno aos poucos. No espelho, você acompanha o desenho da barba e decide onde a navalha para.|We refine the outline in small steps. Watch in the mirror and decide where the razor stops.|Perfilamos poco a poco. Mira el contorno en el espejo y decide dónde se detiene la navaja.','O café sai na hora. A cadeira está pronta. Se preferir passar o corte em silêncio, fique à vontade.|Fresh coffee and a chair ready for you. If you prefer a quiet haircut, just settle in.|Café recién hecho y la silla preparada. Si prefieres un corte en silencio, ponte cómodo.'])
function initValues(){
  const root=$('#value')
  let index=0
  root.innerHTML=`<div class="insta"></div><div><div aria-live="polite" aria-atomic="true"><small></small><div class="stories">${values.map((title,i)=>`<div><h2>${title}</h2><p>${stories[i]}</p></div>`).join('')}</div></div>${arrow(-1)} ${arrow(1)}</div>`
  function display(step){
    index=(index+step+values.length)%values.length
    root.querySelector('.insta').style.backgroundPosition=['0 0','100% 0','0 100%'][index]
    root.querySelector('small').textContent=`${t('Nossos valores|Our values|Nuestros valores')} / 0${index+1}`
    root.querySelectorAll('.stories > div').forEach((slide,i)=>slide.setAttribute('aria-hidden',String(i!==index)))
  }
  root.querySelectorAll('button').forEach((button,i)=>button.addEventListener('click',()=>display(i?1:-1)))
  display(0)
}
const unit=t('Unidade principal|Main location|Sede principal'),address=t('Endereço a definir|Address to be confirmed|Dirección por confirmar')
function home(){
$('#app').innerHTML=`<header><button class="hamb" aria-haspopup="dialog" aria-label="${menuLabel}" onclick="menu()">${icon('M2 8h20M2 16h20')}</button>${logo}<nav aria-label="${t('Principal|Main|Principal')}">${nav}</nav><div class="tools"><button aria-label="${account}" onclick="profile()">${icon('M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0')}</button><button aria-label="${bag}" onclick="basket()">${icon('M4 7h16l1 14H3ZM9 9V5a3 3 0 0 1 6 0v4')}<sup id="qty"></sup></button></div></header>
<div id="inicio" role="region" aria-labelledby="hero-title"><div class="intro"><small>${t('Barbearia Barão|Barão Barbershop|Barbería Barão')}</small><h1 id="hero-title">${t('O corte é<br><em>seu.</em>|Your cut,<br><em>your way.</em>|Tu corte,<br><em>a tu manera.</em>')}</h1><div class="actions"><button class="white" onclick="begin(0)">${book} &nbsp; ↗</button><a href="#unidades">${units} &nbsp; ↓</a></div></div><a class="bottom" href="#servicos">${services} ↓</a></div>
<main>
<section id="servicos"><h2>${services}</h2><div class="grid">${[0,1,2].map(card).join('')}</div>
<details open><summary>${t('Serviços e duração|Services and duration|Servicios y duración')}</summary><div class="table">${[[0,6,7],[1,8],[2],[4],[3,9],[5]].map((a,j)=>`<div><small>${texts(['Cortes|Haircuts|Cortes','Barba|Beard|Barba','Combos|Packages|Combos','Coloração|Colour|Coloración','Lavatório e massagem|Wash & massage|Lavado y masaje','Cuidados|Grooming|Cuidados'])[j]}</small>${a.map(i=>`<button onclick="begin(${i})">${names[i]}<span>${mins[i]} min ↗</span></button>`).join('')}</div>`).join('')}</div></details></section>
<section id="agenda"><div><small>${unit}</small><h2>${t('Dias mais disputados|Busiest days|Días más solicitados')}</h2><p>${t('Escolha um dia para ver os horários livres.|Choose a day to see available times.|Elige un día para ver los horarios disponibles.')}</p><div id="legend"></div></div><div id="month"></div></section>
<section><h2>${t('Serviços extras|Extra services|Servicios adicionales')}</h2><div class="grid">${[3,4,5].map(card).join('')}</div></section>
<section id="casa"><div id="value"></div></section>
<section id="produtos"><div class="row"><h2>${shop}</h2><a class="view-all" href="${shopUrl}">${t('Ver todos|View all|Ver todos')}${icon('M4 12h16m-6-6 6 6-6 6')}</a></div><div id="items"></div></section>
<section><h2 id="reviews-title">${t('O que nossos clientes dizem|What our clients say|Lo que dicen nuestros clientes')}</h2><div class="review-meta"><small>${t('Avaliações ilustrativas · Prévia Google|Sample reviews · Google preview|Reseñas ilustrativas · Vista previa de Google')}</small><button id="playback" aria-controls="reviews"></button></div><div id="reviews" role="region" aria-labelledby="reviews-title" tabindex="0"></div></section>
<section id="unidades"><img class="chair" width="1536" height="1024" loading="lazy" src="cadeira.png?v=49" alt="${t('Cadeira de couro com apoio de pés na Barão|Leather barber chair with footrest at Barão|Sillón de cuero con reposapiés en Barão')}"><div><h2>${units}</h2><h3>${unit}</h3><p>${address}<br>${t('Segunda a sábado|Monday to Saturday|Lunes a sábado')} · 09h – 19h</p><button class="white" onclick="begin(0)">${book} ↗</button></div></section>
<aside id="instagram" class="social"><div><small>Instagram · ${t('Perfil ilustrativo|Sample profile|Perfil ilustrativo')}</small><h2>${t('Na cadeira da Barão|In the Barão chair|En la silla de Barão')}</h2><p>${t('Cortes e bastidores da barbearia.|Cuts and life behind the scenes.|Cortes y escenas de la barbería.')}</p></div><div class="wall"><img loading="lazy" src="instagram.png" alt="Barão"><div class="mock"><img loading="lazy" src="perfil.png" alt="${t('Perfil ilustrativo da Barão no Instagram|Sample Barão Instagram profile|Perfil ilustrativo de Barão en Instagram')}"><i></i><i></i></div></div></aside>
</main><div id="shortcuts" role="region" aria-label="${t('Atalhos|Shortcuts|Atajos')}" class="away" inert><button id="float" class="white" onclick="begin(0)">${t('Agendar|Book|Reservar')} ↗</button></div>
<footer>${logo}<p>${t('Cabelo, barba e cuidados pessoais com hora marcada.|Haircuts, shaves and grooming by appointment.|Cortes, afeitado y cuidado personal con cita previa.')}</p><nav aria-label="${t('Rodapé|Footer|Pie de página')}">${nav}</nav><div class="row"><a href="../">← Forma</a>${language}<a href="#instagram">Instagram</a><button onclick="show('Facebook','<p>${t('Perfil a definir|Profile pending|Perfil por definir')}</p>')">Facebook</button><button onclick="show('${t('Privacidade|Privacy|Privacidad')}','<p>${t('Dados salvos apenas neste navegador.|Data stored only in this browser.|Datos guardados solo en este navegador.')}</p>')">${t('Privacidade|Privacy|Privacidad')}</button></div><p>© Barão · ${demo}</p></footer>`
initValues();list(0);calendar();reviews();scrollHeader()
}
