const stock=[[51900,2024,4215],[99990,2025,19222],[86900,2022,23406],[62900,2025,13754],[71900,2025,31245],[47900,2024,3548],[null,2024,null],[null,2025,null],[null,2017,null]]
const money=n=>n==null?'Sob consulta':'R$ '+n.toLocaleString('pt-BR')
const km=i=>i>=6?'Coleção':stock[i][2].toLocaleString('pt-BR')+' km'
const nameOf=i=>bikes[i][0]+' '+bikes[i][1]
const read=k=>new Set(JSON.parse(localStorage.getItem('apex.'+k)||'[]'))
const fav=read('fav'),cart=read('cart')
function toggle(set,i){
 if(set.has(i))set.delete(i);else set.add(i)
 localStorage.setItem('apex.'+(set===cart?'cart':'fav'),JSON.stringify([...set]))
 updateHeart()
 render()
}
function updateHeart(){
 $('.like').setAttribute('aria-pressed',fav.has(current))
 $('#bag b').textContent=cart.size||''
 $('#favorites').classList.toggle('saved',!!fav.size)
}
$('.like').onclick=()=>toggle(fav,current)
const sound=new Audio()
function stopSound(){
 sound.pause()
 $('#sound span').textContent='Ligar moto'
 $('#sound').setAttribute('aria-pressed','false')
}
sound.onended=stopSound
$('#sound').onclick=async()=>{
 if(!sound.paused)return stopSound()
 sound.src=[
  'https://www.bmw-motorrad.com.br/content/dam/bmwmotorradnsc/common/audio/s1000rr/s1000rr_2022_serie.mp3',
  'https://www.bmw-motorrad.co.uk/content/dam/bmwmotorradnsc/common/audio/m1000rr-2022/nsc-m1000rr-P0N3S-sound-aga-titan_akrapovic.mp3'
 ][current-6]||current+'.mp3'
 try{
 await sound.play()
 $('#sound span').textContent='Desligar'
 $('#sound').setAttribute('aria-pressed','true')
 }catch(e){if(e.name!=='AbortError')$('#sound span').textContent='Tentar novamente'}
}
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches,timer
function resetTimer(){
 clearInterval(timer)
 $('#pause').textContent=paused?'▶':'Ⅱ'
 $('#pause').setAttribute('aria-label',paused?'Reproduzir destaques':'Pausar destaques')
 if(!paused)timer=setInterval(()=>{
 if(!document.hidden&&!dialog.open&&!selected&&sound.paused&&scrollY<5&&!lightbox.open&&!gallery.contains(document.activeElement)&&!$('.pin:focus-visible')&&!$('.pin:hover'))show(current+1)
 },8500)
}
$('#pause').onclick=()=>{paused=!paused;resetTimer()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound()})
const disclaimer='<p class="note">Valores das seminovas conforme referência Euroville. Esportivas em exibição sem oferta de venda confirmada. Imagens ilustrativas por IA.</p>'
function seller(i){
 openPanel(`<article><small>Florianópolis</small><h2>Resumo da simulação</h2><p>${i===undefined?[...cart].map(nameOf).join(' · '):nameOf(i)}</p><p>Demonstração de catálogo. Não há vendas ou atendimento nesta versão.</p>${disclaimer}</article>`)
}
function detail(i){
 const [n,v,c,d]=bikes[i], [price,year]=stock[i]
 openPanel(`<img src="${i}.webp" alt="${n}"><article class="info"><small>${c} · ${v}</small><h2>${n}</h2><strong>${money(price)}</strong><p>${d}</p><dl>${[['Ano',year],i>=6?['Uso',i===8?'Somente pista':'Rua e pista']:['Quilometragem',km(i)],['Câmbio',i===5?'CVT':'Manual'],['Combustível','Gasolina']].map(([k,val])=>`<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl><div class="buy"><button class="primary" onclick="seller(${i})">Resumo da simulação</button><button class="like" aria-label="Favoritar" aria-pressed="${fav.has(i)}" onclick="toggle(fav,${i});this.setAttribute('aria-pressed',fav.has(${i}))">${heartIcon}</button></div><button class="row" onclick="if(!cart.has(${i}))toggle(cart,${i});list(true)">${cart.has(i)?'Ver carrinho':'Adicionar ao carrinho ＋'}</button><button class="row" id="feature">Ver em destaque ↑</button><a class="row" href="${sheets[i]}" target="_blank" rel="noopener">Ficha BMW ↗</a>${disclaimer}</article>`)
 $('#feature').onclick=()=>{show(i);dialog.close();window.scrollTo(0,0)}
}
$('.more').onclick=()=>detail(current)
function list(bag){
 const set=bag?cart:fav
 openPanel(`<article><small>Apex · ${set.size.toString().padStart(2,'0')}</small><h2>${bag?'Carrinho':'Favoritos'}</h2>${[...set].map(i=>`<div class="item"><button onclick="detail(${i})"><img src="${i}.webp" alt=""><span>${nameOf(i)}<br><em>${money(stock[i][0])}</em></span></button><button aria-label="Remover ${nameOf(i)}" onclick="toggle(${bag?'cart':'fav'},${i});list(${bag})">×</button></div>`).join('')||`<p>${bag?'Seu carrinho está vazio.':'Toque no coração para guardar uma moto aqui.'}</p>`}${bag&&set.size?`<p>Total de referência</p><strong>${[...set].some(i=>i>=6)?'Sob consulta':money([...set].reduce((a,i)=>a+stock[i][0],0))}</strong><button class="primary" onclick="seller()">Resumo da simulação</button>${disclaimer}`:''}<a class="row" href="#modelos" onclick="dialog.close()">Explorar seminovas ↓</a></article>`)
}
$('#bag').onclick=()=>list(true)
$('#favorites').onclick=()=>list(false)
$('#account').onclick=()=>openPanel(`<article><small>Minha Apex</small><h2>Entrar</h2><p>Acesse seus favoritos e acompanhe sua seleção.</p><button class="google" onclick="document.querySelector('#loginNote').hidden=false"><b>G</b> Continuar com Google</button><p id="loginNote" role="status" hidden>Login em demonstração. A conexão com o Google ainda não está ativa.</p><button class="row" onclick="list(false)">Meus favoritos · ${fav.size}</button><button class="row" onclick="list(true)">Meu carrinho · ${cart.size}</button><p class="note">Por enquanto, suas escolhas ficam salvas neste navegador.</p></article>`)
let category='Todos'
const cats=['Todos','Esportiva','Adventure','Roadster','Urbana']
function filter(c='Todos'){category=c;render()}
function destacarModelo(i){
 window.scrollTo({top:0,behavior:'instant'})
 show(i)
 $('.more').focus({preventScroll:true})
}
function render(){
 $('#filters').innerHTML=cats.map(c=>`<button aria-pressed="${c===category}" onclick="filter('${c}')">${c}</button>`).join('')
 let ids=stock.map((_,i)=>(i+7)%9).filter(i=>(category==='Todos'||bikes[i][2]===category)&&(!$('#year').value||stock[i][1]==$('#year').value)&&(!$('#limit').value||i<6&&stock[i][0]<=+$('#limit').value))
 if($('#order').value){let k=$('#order').value==='price'?0:2;ids.sort((a,b)=>(stock[a][k]??Infinity)-(stock[b][k]??Infinity))}
 $('#grid').innerHTML=ids.map(i=>`<div class="tile"><button onclick="destacarModelo(${i})"><picture><img src="${i}.webp" alt=""></picture><span>${bikes[i][0]} <i>↗</i></span>${bikes[i][1]} · ${stock[i][1]} · ${km(i)}<strong>${money(stock[i][0])}</strong></button><button class="like" aria-label="Favoritar ${nameOf(i)}" aria-pressed="${fav.has(i)}" onclick="toggle(fav,${i})">${heartIcon}</button></div>`).join('')||'<p>Nenhum modelo com esses filtros. <button onclick="resetAll()">Limpar filtros</button></p>'
}
function resetAll(){document.querySelectorAll('#sort select').forEach(el=>el.selectedIndex=0);filter()}
$('#reset').onclick=resetAll
$('#sort').onchange=render
$('.menu').onclick=()=>openPanel('<article><small>Apex</small>'+cats.map((c,i)=>`<a class="row" href="#modelos" onclick="resetAll();filter('${c}');dialog.close()">${i?c:'Todos os modelos'} ↘</a>`).join('')+'<a class="row" href="#loja" onclick="dialog.close()">Apex ↓</a><a class="row" href="../">Portfólio ↗</a></article>')
$('.search').onclick=()=>{
 openPanel('<article><input type="search" aria-label="Buscar modelo" placeholder="Buscar modelo" autofocus><div id="results"></div></article>')
 const input=$('input')
 input.focus()
 const norm=s=>s.toLowerCase().replaceAll(' ','')
 input.oninput=()=>$('#results').innerHTML=bikes.map(([n,v,c],i)=>norm('BMW '+n+v+c).includes(norm(input.value))?`<button class="row" onclick="detail(${i})">${n} · ${v}</button>`:'').join('')||'Nenhum modelo encontrado.'
 input.oninput()
}
show(7);render()
