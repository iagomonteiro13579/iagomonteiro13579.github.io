const $=s=>document.querySelector(s), modal=$('dialog'),panel=$('#panel')
const icons={user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 22v-2a8 7 0 0 1 16 0v2',search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',heart:'M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z',bag:'M4 7h16l1 15H3L4 7M8 9V6a4 4 0 0 1 8 0v3',menu:'M2 7h20M2 16h20'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon))
const cats=['Todos','Gelados','Quentes','Comidas','Grãos'],labels=['','Gelado','Quente','Padaria','Café em grãos']
const products=[
 ['Mocha Gelado',26,'Espresso duplo, leite, calda de chocolate, espuma de cacau e canudo de wafer.',1,'450 ml'],
 ['Matcha Dubai',29,'Matcha batido com leite e pistache, gelo e uma camada de creme de chocolate.',1,'450 ml'],
 ['Macchiato Caramelo',24,'Leite com baunilha, espresso sobre o gelo e fios de caramelo salgado.',1,'450 ml'],
 ['Cold Brew',18,'Café do Cerrado Mineiro extraído a frio por 16 horas e servido com gelo.',1,'350 ml'],
 ['Latte da Casa',17,'Dose dupla de espresso com leite vaporizado e microespuma.',2,'250 ml'],
 ['Mocha Cremoso',22,'Chocolate meio amargo, espresso, leite quente e chantilly.',2,'300 ml'],
 ['Espresso',9,'Dose curta do nosso café de torra média, com notas de castanha e chocolate.',2,'35 ml'],
 ['Cappuccino',16,'Espresso, leite vaporizado e espuma densa polvilhada com cacau.',2,'180 ml'],
 ['Frappé de Morango',23,'Morango batido com leite, gelo e creme de baunilha, com chantilly.',1,'450 ml'],
 ['Frappé de Caramelo',25,'Café batido com gelo e leite, chantilly e calda de caramelo.',1,'450 ml'],
 ['Hibisco & Morango',17,'Infusão de hibisco, morangos frescos e limão sobre gelo.',1,'400 ml'],
 ['Cold Brew Baunilha',22,'Extração a frio com creme de baunilha e gelo.',1,'400 ml'],
 ['Croissant',14,'Massa folhada de longa fermentação com manteiga e casca dourada.',3,'85 g'],
 ['Cookie de Chocolate',12,'Massa de açúcar mascavo com pedaços de chocolate amargo.',3,'90 g'],
 ['Bolo de Limão',15,'Fatia de bolo com raspas de limão-siciliano e glacê cítrico.',3,'110 g'],
 ['Lote 06 · Cerrado',54,'Cerrado Mineiro, Brasil. Arábica de torra média, processo natural. Notas de castanha e chocolate ao leite.',4,'250 g']
].map(([name,price,detail,cat,size],id)=>({name,price,detail,cat,size,id}))
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
// Nome da imagem e quadrante, na ordem dos IDs do cardápio.
const photos=[
 ['foto1',0],['cafe1',0],['foto1',2],['foto1',3],
 ['cafe1',1],['foto2',1],['foto2',2],['cafe1',2],
 ['cafe2',0],['cafe2',1],['cafe2',2],['foto3',3],
 ['foto4',0],['cafe1',3],['cafe2',3],['cafe3',0]
]
function photo(id){
 if(id===15)return '<span class="photo"><span class="piece" style="background:url(cerrado.png) center/cover"></span></span>' 
 const [file,slot]=photos[id]
 return `<span class="photo"><span class="piece" style="--sheet:url(${file}.png);--x:${slot%2*100}%;--y:${Math.floor(slot/2)*100}%"></span></span>`
}
const btn=(a,t,c='')=>`<button class="${c}" data-a="${a}">${t}</button>`
const read=k=>JSON.parse(localStorage.getItem('grao-'+k)||'[]')
let favorites=read('favorites'),cart=read('cart'),cat=0,slide=0,view='',selected=0,qty=1
function update(){
 for(const [key,data,a,count] of [['favorites',favorites,'fav',favorites.length],['cart',cart,'cart',cart.reduce((n,x)=>n+x.quantity,0)]]){
 localStorage.setItem('grao-'+key,JSON.stringify(data))
 const b=$('.tools [data-a='+a+']')
 b.innerHTML=icon(b.dataset.icon)+(count?'<sup>'+count+'</sup>':'')
 }
 document.querySelectorAll('[data-a^="like:"]').forEach(b=>{
 const on=favorites.includes(+b.dataset.a.split(':')[1])
 b.classList.toggle('liked',on);b.setAttribute('aria-pressed',on)
 })
}
const like=id=>`<button class="heart" data-a="like:${id}" aria-label="Favoritar ${products[id].name}">${icon('heart')}</button>`
// Perfil sensorial, textura, preparo e sugestão de acompanhamento.
const profiles = [
 ['Cacau · Chocolate ao leite','Cremoso','O chocolate fica no fundo do copo. Sobre o leite e o gelo, entram duas doses de espresso. A espuma de cacau e o wafer dão o contraste entre cremoso e crocante.',12],
 ['Chá verde · Pistache · Cacau','Aveludado','Batemos o matcha com um pouco de água até dissolver. Juntamos leite, pistache e gelo e terminamos com uma camada de creme de chocolate.',14],
 ['Caramelo salgado · Baunilha','Leve','O espresso entra por último, sobre o leite frio com baunilha. O caramelo salgado fica por cima do gelo. Misture se quiser um sabor mais uniforme.',13],
 ['Castanha · Chocolate','Corpo médio','Deixamos o café do Cerrado Mineiro em infusão a frio por 16 horas. Depois de filtrado, ele vai direto da garrafa para o copo com gelo.',14],
 ['Leite · Castanha','Sedoso','Usamos duas doses de espresso e incorporamos o leite vaporizado em um fio contínuo. A microespuma forma uma camada fina na superfície.',12],
 ['Chocolate amargo · Creme','Encorpado','Dissolvemos o chocolate meio amargo no espresso quente antes de acrescentar o leite. O chantilly derrete aos poucos e suaviza o amargor do cacau.',13],
 ['Castanha · Chocolate ao leite','Corpo médio','Moemos o café do Cerrado Mineiro na hora e fazemos uma extração curta. A crema guarda o aroma do grão de torra média.',13],
 ['Cacau · Leite · Café','Espuma densa','Uma dose de espresso recebe leite vaporizado e uma camada generosa de espuma. No final, uma pitada de cacau fica sobre o leite.',12],
 ['Morango · Baunilha','Cremoso','Batemos o morango com leite, creme de baunilha e gelo até engrossar. Por cima, chantilly e pedacinhos de morango.',13],
 ['Caramelo · Café','Cremoso','O café já frio é batido com leite e gelo. Finalizamos com chantilly e alguns fios de caramelo.',12],
 ['Hibisco · Morango · Limão','Leve','Preparamos a infusão de hibisco e deixamos esfriar. Só depois entram o limão, as fatias de morango e o gelo.',14],
 ['Baunilha · Castanha','Aveludado','O creme de baunilha cai sobre o cold brew de 16 horas. Antes de mexer, prove o contraste do creme doce com o café puro.',12],
 ['Manteiga · Massa tostada','Folhado','A massa descansa entre as dobras de manteiga. No forno, o vapor separa as camadas e deixa o miolo leve sob a casca dourada.',4],
 ['Açúcar mascavo · Chocolate amargo','Centro macio','Misturamos o chocolate em pedaços irregulares à massa de açúcar mascavo. Tiramos do forno quando as bordas já estão douradas e o centro ainda está macio.',6],
 ['Limão-siciliano · Baunilha','Miolo macio','As raspas de limão perfumam a massa. Depois que o bolo esfria, espalhamos uma camada fina de glacê cítrico e esperamos firmar antes de cortar.',3],
 ['Castanha · Chocolate ao leite','Corpo médio','Para uma xícara, moa 15 g de café em espessura média. Umedeça o pó com 30 ml de água quente, espere 30 segundos e despeje mais 210 ml aos poucos. A extração leva cerca de três minutos.',12]
]
function isolated(id){
 const file=1+Math.floor(id/4)
 return `<span class="isolated piece cut-${id}" style="--sheet:url(grade${file}.png);--x:${(id%2)*100}%;--y:${Math.floor(id/2)%2*100}%"></span>`
}
function cards(list){
 return list.map(({id,name,cat,size,price})=>`
  <article class="menu-card">
   <button class="choose" data-a="item:${id}">
    ${photo(id)}
    <strong>${name}</strong>
    <span class="kind">${labels[cat]} · ${size}</span>
    <span class="notes">${profiles[id][0]}</span>
    <span class="cost">${money(price)}</span>
   </button>
   ${like(id)}
  </article>`).join('')||'<p>Nenhum item encontrado.</p>'
}
function productView(id){
 const {name,detail,price,cat,size}=products[id]
 const [taste,texture,story,other]=profiles[id]
 const beans=cat===4, food=cat===3
 const pair=products[other]
 const data=beans?[['Moagem','Em grãos'],['Peso',size],['Torra','Média'],['Processo','Natural']]:
 [[food?'Textura':'Perfil',texture],[food?'Porção':'Volume',size]]
 return `<div class="product-main">
   <div class="presentation">
    <div class="product-shot" role="img" aria-label="${name}">
     <div class="studio">${isolated(id)}</div>${photo(id)}
    </div>
    ${like(id)}
    <div class="angles" role="group" aria-label="Fotos de ${name}">
     <button data-a="photo:0" aria-pressed="true">Produto</button>
     <button data-a="photo:1" aria-pressed="false">Na cafeteria</button>
    </div>
   </div>
   <div class="order">
    <small>Grão &nbsp; / &nbsp; ${labels[cat]}</small>
    <h3 id="itemName">${name}</h3>
    <p>${detail}</p>
    <strong class="price">${money(price)}</strong>
    <dl>
     <div class="flavors"><dt>Notas de sabor</dt><dd>${taste}</dd></div>
     ${data.map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}
    </dl>
    <div class="buy">${step(id,qty)}${btn('add','Adicionar à sacola','cta')}</div>
   </div>
  </div>
  <div class="more">
   <div class="recipe">
    <small>${beans?'Cerrado Mineiro · Brasil':food?'Da nossa padaria':'Do balcão'}</small>
    <h4>${beans?'Coado em casa':food?'Como assamos':'Como preparamos'}</h4>
    <p>${story}</p>
   </div>
   <div class="pair">
    <small>Combina com</small>
    <button data-a="item:${other}">${photo(other)}<span><b>${pair.name}</b>${money(pair.price)}</span><span aria-hidden="true">↗</span></button>
   </div>
  </div>`
}
function refreshOrder(){
 const price=products[selected].price
 const available=20-(cart.find(x=>x.id===selected)?.quantity||0)
 qty=Math.max(1,Math.min(available,qty))
 const stepper=$('.buy .step')
 stepper.childNodes[1].textContent=qty
 stepper.firstElementChild.disabled=qty<=1
 stepper.lastElementChild.disabled=qty>=available
 const add=$('.buy .cta')
 add.disabled=!available
 add.textContent=available?(qty===1?'Adicionar à sacola':'Adicionar · '+money(price*qty)):'Limite de 20 na sacola'
}

function render(){
 $('#tabs').innerHTML=cats.map((t,i)=>btn('cat'+i,t,cat===i?'active':'')).join('')+
  '<button id="fidelidade" data-a="club" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M3 9h18v4H3zM5 13v9h14v-9M12 9v13M12 9C2 9 4 1 8 3q3 1 4 6C22 9 20 1 16 3q-3 1-4 6Z"/></svg>Fidelidade</button>'
 const order=$('#sort').selectedIndex
 let list=products.filter(p=>!cat||cat===p.cat)
 if(order) list.sort((a,b)=>(a.price-b.price)*(order===1?1:-1))
 $('#grid').innerHTML=cards(list);update()
}
$('#sort').onchange=render
const step=(i,n)=>`<div class="step"><button aria-label="Diminuir" data-a="minus:${i}">−</button>${n}<button aria-label="Aumentar" data-a="plus:${i}" ${n>=20?'disabled':''}>+</button></div>`

let demo=false
function account(){
 const signed=demo?'<h3>Minha conta</h3><p>Perfil de demonstração</p>'+btn('club','Fidelidade','opt')+btn('fav','Meus favoritos','opt')+btn('cart','Minha sacola','opt')+btn('logout','Sair','cta'):`
 <h3>Entrar na Grão</h3>
 <p>Veja seus favoritos e sua sacola neste navegador.</p>
 <form id="login" autocomplete="off">
 <button type="button" class="guest" data-a="demo">Usar perfil de demonstração →</button></form>`
 return '<section class="account"><div class="cover">GRÃO</div>'+signed+'<p class="hint">Simulação local. Use dados fictícios. Nenhuma credencial é enviada ou salva.</p></section>'
}
let receiptTotal=null
function openPanel(v){
 view=v
 if(v==='club')return club.open()
 let content=''
 if(v==='account')content=account()
 if(v==='menu')content=$('nav').innerHTML.replaceAll('<button','<p><button').replaceAll('</button>','</button></p>')
 if(v==='fav')content='<h3>Favoritos</h3>'+(favorites.length?'<div class="results">'+cards(favorites.map(i=>products[i]))+'</div>':'<p>Use o coração para guardar suas escolhas favoritas.</p>'+btn('cat0','Explorar coleção','cta'))
 if(v==='search')content='<h3>Pesquisar</h3><input type="search" aria-label="Buscar no catálogo" placeholder="Bebida, ingrediente ou origem"><div class="results">'+cards(products)+'</div>'
 if(v==='item')content=productView(selected)
 modal.classList.toggle('product',v==='item')
 modal.setAttribute('aria-label',v==='item'?products[selected].name:'Grão')
 if(v==='cart'||v==='summary'){
 const summary=v==='summary'
 content='<small>'+(summary?'03':'02')+' / 03</small><h3>'+(summary?'Resumo da seleção':'Minha sacola')+'</h3>'
 content+=cart.map(({id,quantity})=>{
 const p=products[id]
 return `<div class="row">${photo(id)}<div><strong>${p.name}</strong><p>${labels[p.cat]} · ${money(p.price*quantity)}</p>${summary?'Qtd. '+quantity:step(id,quantity)}</div>${summary?'':btn('remove:'+id,'Remover')}</div>`
 }).join('')
 content+=cart.length?'<h3>Total '+money(cart.reduce((sum,x)=>sum+products[x.id].price*x.quantity,0))+'</h3>'+(summary?'<p>Simulação de portfólio. Nenhum pedido ou pagamento será realizado.</p>'+btn('demo-finish','Simular retirada no balcão','cta')+'<p>'+btn('cart','Editar sacola')+'</p>':btn('summary','Revisar seleção','cta')):'<p>Sua sacola está vazia.</p>'
 if(summary&&cart.length)content+=btn('checkout','Apresentar ao caixa →','cta')
 content+= '<p>'+btn('cat0','Continuar explorando →')+'</p>'
 }
 if(v==='item')content='<small>01 / 03</small>'+content
 if(v==='receipt'&&receiptTotal!==null)content='<div data-receipt role="status"><h3>Retirada simulada</h3><p>Total '+money(receiptTotal)+'</p><p>Nenhum pedido foi enviado ou cobrado.</p></div>'+btn('cat0','Continuar explorando →','cta')
 panel.innerHTML=content
 panel.dataset.view=v
 if(v==='item')refreshOrder()
 const form=$('#login')
 if(form)form.onsubmit=e=>{e.preventDefault();demo=true;openPanel('account')}
 if(!modal.open)modal.showModal()
 modal.scrollTop=0

 if(v==='search'){
 const input=$('input');input.focus()
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 input.oninput=()=>{$('.results').innerHTML=cards(products.filter(p=>norm([p.name,p.detail,profiles[p.id][0],cats[p.cat],labels[p.cat]].flatMap(v=>[v,window.formaText?.(v)??v]).join(' ')).includes(norm(input.value.trim()))));update()}
 }
 update()
}
document.addEventListener('click',e=>{
 if(e.target===modal){
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return modal.close()
 }
 const b=e.target.closest('[data-a]');if(!b)return
 const [a,val]=b.dataset.a.split(':'),id=Number(val)
 if(a==='checkout')return club.checkout()
 if(a==='demo-finish'){
  if(!cart.length)return
  receiptTotal=cart.reduce((sum,x)=>sum+products[x.id].price*x.quantity,0)
  cart=[]
  update()
  return openPanel('receipt')
 }
 if(a==='reveal'){
 const input=$('.password input')
 input.type=input.type==='password'?'text':'password'
 b.textContent=input.type==='password'?'Mostrar':'Ocultar'
 return
 }
 if(a==='demo'||a==='logout'){demo=a==='demo';return openPanel('account')}
 if(a==='close')return modal.close()
 if(a.startsWith('cat')){modal.close();cat=+a.slice(3);render();$('#colecao').scrollIntoView();return}
 if(a==='home'){modal.close();$('#casa').scrollIntoView();return}
 if(a==='photo'){
  $('.presentation').classList.toggle('context',id===1)
  document.querySelectorAll('.angles button').forEach((b,n)=>b.setAttribute('aria-pressed',n===id))
  return
 }
 if(a==='like'){
 favorites=favorites.includes(id)?favorites.filter(i=>i!==id):[...favorites,id]
 if(modal.open&&view==='fav')openPanel('fav')
 return update()
 }
 if(a==='item'){selected=id;qty=1;return openPanel(a)}
 if(a==='add'){
 const old=cart.find(x=>x.id===selected)
 if(old)old.quantity=Math.min(20,old.quantity+qty)
 else cart.push({id:selected,quantity:qty})
 return openPanel('cart')
 }
 if(['minus','plus','remove'].includes(a)){
 const delta=a==='plus'?1:-1
 const y=modal.scrollTop
 if(view==='item'){qty+=delta;return refreshOrder()}
 else cart=cart.map(x=>x.id===id?{id,quantity:a==='remove'?0:Math.min(20,x.quantity+delta)}:x).filter(x=>x.quantity>0)
 openPanel(view);modal.scrollTop=y;return
 }
 openPanel(a)
})
render()
const stories=[
 ['No balcão','O cold brew descansa por 16 horas em água fria. No balcão, servimos direto da garrafa sobre bastante gelo.','Ver cold brew',3],
 ['Café em casa','Um pacote de grãos, um moedor e o seu método favorito. Conheça o café que usamos nos espressos da casa.','Ver café em grãos',15],
 ['Café e fornada','O croissant sai dourado, com camadas finas de massa amanteigada. Experimente com um latte quente ou gelado.','Ver croissant',12]
]
let frame=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function showFrame(i){
 frame=i
 const [title,body,action,id]=stories[i]
 $('#album').className='frame'+i
 $('#album').setAttribute('aria-label', ['Barista conversa com um cliente ao lado da máquina de espresso, com um copo de cold brew sobre o balcão','Pacote de café, moedor, caneca e filtro na prateleira','Croissant e latte em uma bandeja'][i])
 $('#caption').textContent=title
 $('#legend').textContent=body
 $('#storyLink').textContent=action+' ↗'
 $('#storyLink').dataset.a='item:'+id
 $('#dots').innerHTML=stories.map(([t],j)=>`<button aria-label="${t}" aria-pressed="${i===j}"></button>`).join('')+'<button>'+(paused?'Reproduzir':'Pausar')+'</button>'
 Array.from($('#dots').children).forEach((el,j)=>el.onclick=()=>{paused=j===3?!paused:true;showFrame(j===3?frame:j);$('#dots').children[j].focus({preventScroll:true})})
}
showFrame(0)
setInterval(()=>{if(!paused&&!modal.open&&!document.hidden)showFrame((frame+1)%3)},5500)

const banners=[
 [0,'capa.png','Espresso, leite e chocolate em camadas, com espuma de cacau e canudo de wafer.'],
 [4,'bannerlatte.png','Espresso duplo com leite vaporizado e uma camada fina de microespuma.'],
 [1,'bannermatcha.png','Matcha com pistache, leite gelado e uma camada de creme de chocolate.']
]
const choices=document.querySelectorAll('.choices button')
choices.forEach((button,i)=>{
 const [id,file,description]=banners[i]
 button.style.backgroundImage='url('+file+')'
 button.onclick=()=>{
  choices.forEach(b=>b.setAttribute('aria-pressed',b===button))
  $('.intro').style.setProperty('--hero','url('+file+')')
  const [first,...rest]=products[id].name.split(' ')
  $('h1').innerHTML=first+'<br><em>'+rest.join(' ')+'</em>'
  $('.intro p').textContent=description
  $('.actions .cta').dataset.a='item:'+id
 }
})
// Galeria ilustrada
const art = $('.art')
const scenes = [
  ['#ffcb66', 'O espresso<br>da casa', 'Na xícara pequena, o café do Cerrado Mineiro tem notas de castanha e chocolate ao leite.', 6, 'Ver espresso'],
  ['#ffa17c', 'Do grão<br>ao moinho', 'O aroma aparece antes da primeira xícara. A gente mói o café bem na hora do preparo.', 15, 'Conhecer o lote'],
  ['#d1d489', 'Coado<br>com calma', 'No filtro, um pouco de água primeiro. Depois, um fio de cada vez até a última gota.', 15, 'Ver café em grãos'],
  ['#adcee4', 'Café<br>no gelo', 'Depois de 16 horas de extração a frio, o café vai direto da garrafa para o copo com gelo.', 3, 'Ver cold brew']
]
const artPhotos = art.querySelectorAll('img')
const selectors = art.querySelectorAll('[aria-pressed]')
const playButton = art.querySelector('.art-play')
const artLink = art.querySelector('.cta')
let sceneIndex = 0
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches
let visible = false
let artTimer
function scheduleScene(){
  clearTimeout(artTimer)
  playButton.textContent = playing ? 'Pausar' : 'Reproduzir'
  art.querySelector('.art-text').setAttribute('aria-live', playing ? 'off' : 'polite')
  if (!playing || !visible || document.hidden || modal.open) return
  artTimer = setTimeout(()=>{
    if(!artLink.matches(':hover,:focus')) selectScene((sceneIndex+1)%scenes.length)
    else scheduleScene()
  },6500)
}
function selectScene(i){
  sceneIndex=i
  const [color,title,body,id,action]=scenes[i]
  art.style.backgroundColor=color
  artPhotos.forEach((img,n)=>{
    img.classList.toggle('current',i===n)
    img.setAttribute('aria-hidden',n!==i)
    selectors[n].setAttribute('aria-pressed',n===i)
  })
  art.querySelector('h2').innerHTML=title
  art.querySelector('p').textContent=body
  artLink.dataset.a='item:'+id
  artLink.textContent=action+' ↗'
  scheduleScene()
}
selectors.forEach((el,i)=>el.onclick=()=>{
  playing=false
  selectScene(i)
})
playButton.onclick=()=>{playing=!playing; scheduleScene()}
document.addEventListener('visibilitychange',scheduleScene)
new MutationObserver(scheduleScene).observe(modal,{attributes:true,attributeFilter:['open']})
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  scheduleScene()
},{threshold:0.15}).observe(art)
scheduleScene()
