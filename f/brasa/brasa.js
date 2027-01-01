const $=s=>document.querySelector(s), modal=$('dialog'),panel=$('#panel')
const icons={user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 22v-2a8 7 0 0 1 16 0v2',search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',heart:'M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z',bag:'M4 7h16l1 15H3L4 7M8 9V6a4 4 0 0 1 8 0v3',menu:'M2 7h20M2 16h20'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon))
const cats=['Todos','Isqueiros','Charutos','Caixas'],labels=['','Isqueiro','Unidade','Caixa com 10']
const names=['Noir Éclat','Argent 1920','Vert Impérial','Or Cannelé','Reserva Real','Gran Oscuro','Corona Clara','Valle Verde']
const details=['Laca preta e detalhes dourados','Metal prateado com gravação diamantada','Laca esmeralda e detalhes dourados','Metal dourado com frisos verticais','República Dominicana · Robusto · Médio','Nicarágua · Toro · Intenso','Honduras · Corona · Suave','Nicarágua · Robusto · Médio']
const products=[4890,5260,4980,6490,165,198,125,148,1485,1782,1125,1332].map((price,id)=>{
 const i=id>7?id-4:id
 return {id,price,name:names[i],detail:details[i],cat:1+Math.floor(id/4)}
})
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const photo=id=>`<div class="photo"><span class="piece" style="--x:${id%4*100/3}%;--y:${Math.floor(id/4)*50}%"></span></div>`
const btn=(a,t,c='')=>`<button class="${c}" data-a="${a}">${t}</button>`
const read=k=>JSON.parse(localStorage.getItem('brasa-'+k)||'[]')
let favorites=read('favorites'),cart=read('cart'),cat=0,slide=0,view='',selected=0,qty=1
function update(){
 for(const [key,data,a,count] of [['favorites',favorites,'fav',favorites.length],['cart',cart,'cart',cart.reduce((n,x)=>n+x.quantity,0)]]){
 localStorage.setItem('brasa-'+key,JSON.stringify(data))
 const b=$('.tools [data-a='+a+']')
 b.innerHTML=icon(b.dataset.icon)+(count?'<sup>'+count+'</sup>':'')
 }
 document.querySelectorAll('[data-a^="like:"]').forEach(b=>{
 const on=favorites.includes(+b.dataset.a.split(':')[1])
 b.classList.toggle('liked',on);b.setAttribute('aria-pressed',on)
 })
}
const like=id=>`<button class="heart" data-a="like:${id}" aria-label="Favoritar ${products[id].name}">${icon('heart')}</button>`
function cards(list){
 return list.map(({id,name,cat,price})=>`<article><button data-a="item:${id}">${photo(id)}<small>${labels[cat]}</small><strong>${name}</strong>${money(price)}</button>${like(id)}</article>`).join('')||'<p>Nenhum item encontrado.</p>'
}
function render(){
 $('#tabs').innerHTML=cats.map((t,i)=>btn('cat'+i,t,cat===i?'active':'')).join('')
 const order=$('#sort').selectedIndex
 let list=products.filter(p=>!cat||cat===p.cat)
 if(order) list.sort((a,b)=>(a.price-b.price)*(order===1?1:-1))
 $('#grid').innerHTML=cards(list);update()
}
$('#sort').onchange=render
function hero(n){
 slide=(n+3)%3;$('#inicio').dataset.slide=slide
 $('.thumbs').innerHTML=['Seleção','Isqueiros','Charutos'].map((s,i)=>`<button class="${slide===i?'active':''}" aria-label="Ver ${s}" data-a="slide:${i}"></button>`).join('')
 $('h1').innerHTML=['O ritual<br>da <em>chama</em>','Isqueiros<br>de <em>luxo</em>','Charutos<br><em>importados</em>'][slide]
 $('.intro button').dataset.a='cat'+slide
}
const step=(i,n)=>`<div class="step"><button aria-label="Diminuir" data-a="minus:${i}">−</button>${n}<button aria-label="Aumentar" data-a="plus:${i}" ${n>=20?'disabled':''}>+</button></div>`

// Fichas ilustrativas da coleção conceitual
function specs(id){
 const p=products[id], i=id%4
 const lighter=p.cat===1
 const [origin,format,strength]=p.detail.split(' · ')
 const rows=lighter?[
 ['Origem',['Paris, França','Genebra, Suíça','Florença, Itália','Paris, França'][i]],
 ['Corpo','Latão maciço'],
 ['Acabamento',p.detail],
 ['Chama',['Suave simples','Suave dupla','Suave simples','Suave dupla'][i]],
 ['Ignição','Roldana com pedra substituível'],
 ['Combustível','Gás butano · Recarregável'],
 ['Dimensões',['62 × 37 × 11','65 × 38 × 12','60 × 35 × 11','66 × 39 × 12'][i]+' mm'],
 ['Peso',['112','128','105','134'][i]+' g'],
 ['Acompanha','Estojo, flanela e manual de cuidados']
 ]:[
 ['Origem',origin],['Formato',format],['Intensidade',strength],
 ['Comprimento',['124','152','142','127'][i]+' mm'],
 ['Calibre (anel)',['50','54','42','52'][i]],
 ['Capa',['Habano equatoriana','San Andrés mexicana','Connecticut equatoriana','Corojo nicaraguense'][i]],
 ['Miolo',['Folhas dominicanas','Estelí e Jalapa, Nicarágua','Folhas hondurenhas','Condega e Jalapa, Nicarágua'][i]],
 ['Produção','Enrolado à mão com folhas inteiras'],
 ['Apresentação',p.cat===3?'Caixa de cedro com 10 charutos':'1 charuto com anilha individual']
 ]
 return '<section class="spec"><h4>Ficha técnica</h4><dl>'+rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><p>Dados ilustrativos da coleção Brasa.</p></section>'
}
let demo=false
function account(){
 const signed=demo?'<h3>Minha conta</h3><p>Perfil de demonstração</p>'+btn('fav','Meus favoritos','opt')+btn('cart','Minha sacola','opt')+btn('logout','Sair','cta'):`
 <h3>Entrar na Brasa</h3>
 <p>Veja seus favoritos e sua sacola neste navegador.</p>
 <form id="login" autocomplete="off">
 <button type="button" class="guest" data-a="demo">Usar perfil de demonstração →</button></form>`
 return '<section class="account"><div class="cover">BRASA</div>'+signed+'<p class="hint">Simulação local. Use dados fictícios. Nenhuma credencial é enviada ou salva.</p></section>'
}
let receiptTotal=null
function openPanel(v){
 view=v
 let content=''
 if(v==='account')content=account()
 if(v==='menu')content=$('nav').innerHTML.replaceAll('<button','<p><button').replaceAll('</button>','</button></p>')
 if(v==='about')content='<h3>A Brasa</h3><p>Uma boutique conceitual de isqueiros de luxo e charutos importados, criada para o portfólio Forma.</p><p>Produtos, origens e preços são ilustrativos. A sacola fica neste navegador e não gera pedidos.</p>'+btn('cat0','Conhecer a coleção','cta')
 if(v==='fav')content='<h3>Favoritos</h3>'+(favorites.length?'<div class="results">'+cards(favorites.map(i=>products[i]))+'</div>':'<p>Use o coração para guardar suas peças favoritas.</p>'+btn('cat0','Explorar coleção','cta'))
 if(v==='search')content='<h3>Pesquisar</h3><input type="search" aria-label="Buscar no catálogo" placeholder="Nome, origem ou acabamento"><div class="results">'+cards(products)+'</div>'
 if(v==='item'){
 const {name,detail,price,cat}=products[selected]
 content=`<article>${photo(selected)}${like(selected)}</article><h3>${name}</h3><p>${detail}</p>`+
 (cat===1?'<p>Chama suave · Recarregável</p>':[2,3].map(k=>btn('item:'+(selected%4+4*(k-1)),labels[k],'opt '+(k===cat?'active':''))).join(''))+
 `<div class="row">${step(selected,qty)} <strong>${money(price*qty)}</strong></div>`+btn('add','Adicionar à sacola','cta')+specs(selected)
 }
 if(v==='cart'||v==='summary'){
 const summary=v==='summary'
 content='<small>'+(summary?'03':'02')+' / 03</small><h3>'+(summary?'Resumo da seleção':'Minha sacola')+'</h3>'
 content+=cart.map(({id,quantity})=>{
 const p=products[id]
 return `<div class="row">${photo(id)}<div><strong>${p.name}</strong><p>${labels[p.cat]} · ${money(p.price*quantity)}</p>${summary?'Qtd. '+quantity:step(id,quantity)}</div>${summary?'':btn('remove:'+id,'Remover')}</div>`
 }).join('')
 content+=cart.length?'<h3>Total '+money(cart.reduce((sum,x)=>sum+products[x.id].price*x.quantity,0))+'</h3>'+(summary?'<p>Simulação de portfólio. Nenhum pedido ou pagamento será realizado.</p>'+btn('demo-finish','Simular retirada no balcão','cta')+'<p>'+btn('cart','Editar sacola')+'</p>':btn('summary','Revisar seleção','cta')):'<p>Sua sacola está vazia.</p>'
 content+= '<p>'+btn('cat0','Continuar explorando →')+'</p>'
 }
 if(v==='item')content='<small>01 / 03</small>'+content
 if(v==='receipt'&&receiptTotal!==null)content='<div data-receipt role="status"><h3>Retirada simulada</h3><p>Total '+money(receiptTotal)+'</p><p>Nenhum pedido foi enviado ou cobrado.</p></div>'+btn('cat0','Continuar explorando →','cta')
 panel.innerHTML=content
 panel.dataset.view=v
 const form=$('#login')
 if(form)form.onsubmit=e=>{e.preventDefault();demo=true;openPanel('account')}
 if(!modal.open)modal.showModal()
 modal.scrollTop=0

 if(v==='search'){
 const input=$('input');input.focus()
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 input.oninput=()=>{$('.results').innerHTML=cards(products.filter(p=>norm([p.name,p.detail,cats[p.cat],labels[p.cat]].flatMap(v=>[v,window.formaText?.(v)??v]).join(' ')).includes(norm(input.value.trim()))));update()}
 }
 update()
}
document.addEventListener('click',e=>{
 if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)return modal.close()
 const b=e.target.closest('[data-a]');if(!b)return
 const [a,val]=b.dataset.a.split(':'),id=Number(val)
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
 if(a==='slide')return hero(id)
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
 if(view==='item')qty=Math.max(1,Math.min(20,qty+delta))
 else cart=cart.map(x=>x.id===id?{id,quantity:a==='remove'?0:Math.min(20,x.quantity+delta)}:x).filter(x=>x.quantity>0)
 openPanel(view);modal.scrollTop=y;return
 }
 openPanel(a)
})
hero(0);render()