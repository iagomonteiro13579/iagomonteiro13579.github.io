const products=texts(['Pomada matte|Matte pomade|Pomada mate','Óleo para barba|Beard oil|Aceite para barba','Balm para barba|Beard balm|Bálsamo para barba','Shampoo para barba|Beard shampoo|Champú para barba'])
const sizes=['90 g','30 ml','100 ml','200 ml'],cost=[69,59,65,49],categories=texts(['Todos|All|Todos','Cabelo|Hair|Cabello','Barba|Beard|Barba'])
const details=texts(['Fixação forte e acabamento seco. Modele com os dedos no cabelo seco.|Strong hold with a matte finish. Style dry hair with your fingers.|Fijación fuerte y acabado mate. Aplica con los dedos sobre el pelo seco.','Para suavizar os fios. Espalhe algumas gotas com as mãos.|Work a few drops through your beard to soften it.|Distribuye unas gotas con las manos para suavizar la barba.','Textura leve para alinhar a barba. Finalize com o pente.|A light balm to tame your beard. Finish with a comb.|Textura ligera para dar forma a la barba. Termina con el peine.','Massageie na barba úmida e enxágue antes de finalizar.|Massage into damp hair and rinse before styling.|Masajea sobre la barba húmeda y aclara antes de peinar.'])
const query=new URLSearchParams(location.search)
const inShop=query.has('loja'),editingShop=inShop&&query.has('editar')
const homeUrl=location.protocol==='file:'?'index.html':'./'
const catalogKey='barao-products',bagKey='barao-bag'
const originalProducts=products.map((name,i)=>({name,size:sizes[i],price:cost[i],description:details[i],category:i?2:1}))
categories.push(t('Outros|Other|Otros'))
function loadArray(key){
  try{
    const value=JSON.parse(db.getItem(key))
    return Array.isArray(value)?value:[]
  }catch{return []}
}
function getCatalog(){
  return originalProducts.concat(loadArray(catalogKey).map(p=>
    p&&typeof p.name==='string'&&typeof p.description==='string'&&typeof p.size==='string'&&
    Number.isFinite(p.price)&&p.price>0&&[1,2,3].includes(p.category)?p:null))
}
let catalog=getCatalog(),cart=readBag(),category=0
function readBag(){
  const stored=loadArray(bagKey)
  return catalog.map((item,i)=>item&&Number.isSafeInteger(stored[i])&&stored[i]>0?stored[i]:0)
}
function displayCount(){
  const count=cart.reduce((a,b)=>a+b,0)
  $('#qty').textContent=count||''
  $('#qty').parentElement.setAttribute('aria-label',count?`${bag} · ${count}`:bag)
}
function save(){
  db.setItem(bagKey,JSON.stringify(cart))
  displayCount()
}
function photo(i){
  if(i<originalProducts.length)return `<span class="photo p${i}"></span>`
  const image=catalog[i].image
  if(typeof image==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(image))
    return `<img class="photo custom-photo" alt="" loading="lazy" src="${safe(image)}">`
  return `<span class="photo placeholder">${brandMark}</span>`
}
const buy=i=>`<button class="buy" onclick="change(${i},1)">${money(catalog[i].price)}<span>${t('Adicionar|Add|Añadir')} ＋</span></button>`
function productCard(item,i){
  const title=inShop?'h2':'h3'
  const remove=editingShop&&i>=originalProducts.length?`<button class="delete-product" onclick="removeProduct(${i})">${t('Remover|Remove|Eliminar')}</button>`:''
  return `<article><button class="product-info" onclick="detail(${i})">${photo(i)}
    <small>${categories[item.category]}${item.size?' · '+safe(item.size):''}</small>
    <${title}>${safe(item.name)}</${title}></button>${buy(i)}${remove}</article>`
}
const foldText=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function list(f=category){
  displayCount()
  if(!inShop){
    $('#items').innerHTML=[0,1,3].map(i=>productCard(catalog[i],i)).join('')
    return
  }
  const filters=$('#filters'),term=foldText($('#search').value.trim())
  const active=categories.map((name,i)=>!i||catalog.some(p=>p?.category===i))
  category=active[f]?f:0
  if(!filters.childElementCount)filters.innerHTML=categories.map((v,i)=>`<button onclick="list(${i})">${v}</button>`).join('')
  Array.from(filters.children).forEach((button,i)=>{
    button.hidden=!active[i]
    button.setAttribute('aria-pressed',String(category===i))
  })
  const cards=[]
  catalog.forEach((p,i)=>{
    if(p&&(!category||p.category===category)&&foldText(p.name+' '+categories[p.category]).includes(term))cards.push(productCard(p,i))
  })
  const total=cards.length
  $('#result-count').textContent=`${total} ${total===1?t('produto|product|producto'):shop.toLowerCase()}`
  $('#items').innerHTML=cards.join('')||`<div class="no-products"><p>${t('Nenhum produto encontrado.|No products found.|No se encontraron productos.')}</p><button onclick="clearSearch()">${t('Limpar filtros|Clear filters|Borrar filtros')}</button></div>`
}
function clearSearch(){
  $('#search').value=''
  list(0)
  $('#search').focus()
}
function detail(i){
  const p=catalog[i]
  show(safe(p.name),photo(i)+safe(p.size)+'<p>'+safe(p.description)+'</p>'+buy(i))
}
function change(i,n){
  cart=readBag()
  cart[i]=Math.max(0,cart[i]+n)
  save()
  basket()
}
function shopPage(){
  document.title=shop+' · Barão'
  document.body.classList.add('shop-page')
  const back=t('Voltar à barbearia|Back to the barbershop|Volver a la barbería')
  const find=t('Buscar produtos|Search products|Buscar productos')
  $('#app').innerHTML=`<header class="shop-header solid">
    <a class="shop-back" aria-label="${back}" href="${homeUrl}#produtos">${icon('M20 12H4l6-6m-6 6 6 6')}<span>${back}</span></a>
    <a class="logo" href="${homeUrl}#inicio">${brandMark}BARÃO</a>
    <button class="shop-bag" onclick="basket()">${icon('M4 7h16l1 14H3ZM9 9V5a3 3 0 0 1 6 0v4')}<span>${bag}</span><sup id="qty"></sup></button>
  </header>
  <main id="produtos">
    ${editingShop?`<div class="edit-tools"><p>${t('Prévia local. Novos itens ficam apenas neste navegador.|Local preview. New items are saved in this browser only.|Vista local. Los productos se guardan solo en este navegador.')}</p><button class="white" onclick="newProduct()">${t('Adicionar produto|Add product|Añadir producto')} ＋</button></div>`:''}
    <div class="shop-title"><h1>${shop}</h1>
    <label class="shop-search">${icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6')}<input type="search" id="search" aria-label="${find}" placeholder="${find}"></label></div>
    <div class="shop-options"><div id="filters" role="group" aria-label="${t('Categorias|Categories|Categorías')}"></div><span id="result-count" role="status"></span></div>
    <div id="items"></div>
  </main>
  <footer>${editingShop?`<a href="${shopUrl}">${t('Ver loja|View store|Ver tienda')} ↗</a>`:`<span>© Barão</span>`}${language}</footer>`
  $('#search').addEventListener('input',()=>list())
  list(0)
}
function newProduct(){
  const title=t('Adicionar produto|Add product|Añadir producto')
  const fileHelp=t('Foto opcional · JPG, PNG ou WebP até 2 MB|Optional photo · JPG, PNG or WebP up to 2 MB|Foto opcional · JPG, PNG o WebP hasta 2 MB')
  show(title,`<form id="add-product">
    <label>${t('Nome do produto|Product name|Nombre del producto')}<input name="product" required maxlength="64" pattern=".*\\S.*"></label>
    <label>${t('Categoria|Category|Categoría')}<select name="category">${categories.slice(1).map((c,i)=>`<option value="${i+1}">${c}</option>`).join('')}</select></label>
    <div class="product-data">
      <label>${t('Preço|Price|Precio')} (R$)<input name="price" required inputmode="decimal" pattern="[0-9]{1,6}([,.][0-9]{1,2})?" placeholder="49,90"></label>
      <label>${t('Tamanho|Size|Tamaño')}<input name="size" maxlength="20" placeholder="100 ml"></label>
    </div>
    <label>${t('Descrição|Description|Descripción')}<textarea rows="2" maxlength="420" name="description"></textarea></label>
    <label>${fileHelp}<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
    <p role="alert"></p>
    <button class="primary">${t('Salvar neste navegador|Save in this browser|Guardar en este navegador')}</button>
  </form>`)
  const form=$('#add-product')
  form.onsubmit=async e=>{
    e.preventDefault()
    const values=new FormData(form),file=values.get('photo')
    const item={
      name:values.get('product').trim(),category:Number(values.get('category')),
      price:Number(values.get('price').replace(',','.')),size:values.get('size').trim(),
      description:values.get('description').trim(),image:''
    }
    const alert=form.querySelector('[role=alert]'),submit=form.querySelector('button')
    if(!item.name||!(item.price>0)){
      alert.textContent=t('Informe o nome e um preço maior que zero.|Enter a name and a positive price.|Indica el nombre y un precio mayor que cero.')
      return
    }
    if(file.size>2000000||file.size&&!['image/jpeg','image/webp','image/png'].includes(file.type)){
      alert.textContent=fileHelp
      return
    }
    submit.disabled=true
    try{
      if(file.size){
        item.image=await new Promise((resolve,reject)=>{
          const reader=new FileReader()
          reader.onload=()=>resolve(reader.result)
          reader.onerror=reject
          reader.readAsDataURL(file)
        })
        const check=new Image()
        check.src=item.image
        await check.decode()
      }
      if(!panel.open||!form.isConnected)return
      const extras=loadArray(catalogKey)
      extras.push(item)
      db.setItem(catalogKey,JSON.stringify(extras))
    }catch{
      alert.textContent=t('Não foi possível salvar. Tente uma foto menor ou salve sem foto.|Could not save. Try a smaller photo or save without one.|No se pudo guardar. Prueba con una foto más pequeña o sin foto.')
      submit.disabled=false
      return
    }
    panel.close()
    $('#search').value=''
    category=0
    syncShop()
    const added=$('#items article:last-child .product-info')
    added.focus({preventScroll:true})
    added.scrollIntoView({block:'center'})
  }
}
function removeProduct(i){
  if(!editingShop||i<originalProducts.length)return
  show(t('Remover produto?|Remove product?|¿Eliminar producto?'),`<p>${safe(catalog[i].name)}</p>
    <button class="primary">${t('Remover deste navegador|Remove from this browser|Eliminar de este navegador')}</button>
    <button class="back" onclick="panel.close()">${cancel}</button>`)
  panel.querySelector('.primary').onclick=()=>{
    const extras=loadArray(catalogKey)
    extras[i-originalProducts.length]=null
    db.setItem(catalogKey,JSON.stringify(extras))
    panel.close()
    syncShop()
  }
}
function syncShop(){
  catalog=getCatalog()
  cart=readBag()
  list()
  if(panel.open&&$('#title').textContent===bag&&panel.querySelector('[data-focus]'))basket()
}
addEventListener('pageshow',e=>{if(e.persisted)syncShop()})
addEventListener('storage',e=>{if([bagKey,catalogKey,null].includes(e.key))syncShop()})
function basket(){let total=0;const rows=cart.map((q,i)=>{if(!q||!catalog[i])return "";total+=q*catalog[i].price;return q?`<div class="row"><span>${safe(catalog[i].name)}<br>${money(q*catalog[i].price)}</span><button data-focus="minus-${i}" aria-label="${t('Diminuir quantidade de|Decrease quantity of|Reducir cantidad de')} ${safe(catalog[i].name)}" onclick="change(${i},-1)">−</button>${q}<button data-focus="plus-${i}" aria-label="${t('Aumentar quantidade de|Increase quantity of|Aumentar cantidad de')} ${safe(catalog[i].name)}" onclick="change(${i},1)">+</button></div>`:''}).join('')
show(bag,total?rows+`<p>Total · ${money(total)}</p><p>${t('Retirada na barbearia|Pick up at the shop|Recogida en la barbería')} · ${demo}</p><button class="primary" onclick="finish()">${t('Simular pedido|Simulate order|Simular pedido')}</button>`:`<p>${t('Sua sacola está vazia.|Your bag is empty.|Tu bolsa está vacía.')}</p><a href="${shopUrl}" onclick="panel.close()">${shop} ↗</a>`)}
function finish(){cart.fill(0);save();show(bag,`<p>${t('Pedido simulado. Nenhuma cobrança.|Simulated order. No charge.|Pedido simulado. Sin cobro.')}</p>`)}

function reviews(){
const quotes=texts(['Mostrei uma foto do corte e o Gabriel acertou até o comprimento da franja.|I showed Gabriel a photo and he even got the fringe length right.|Le enseñé una foto a Gabriel y acertó hasta el largo del flequillo.','A toalha quente antes da navalha é a minha parte favorita.|The hot towel before the shave is my favourite part.|La toalla caliente antes del afeitado es mi parte favorita.','Foi a primeira vez que saí com a barba do jeito que pedi.|For once, my beard looked exactly how I asked.|Por primera vez salí con la barba tal como la pedí.','Marquei no intervalo do trabalho e fui atendido na hora.|Booked on my lunch break and they were right on time.|Reservé en mi descanso y me atendieron puntualmente.'])
const r=$('#reviews');r.innerHTML=quotes.map((q,i)=>`<article><b>${['Daniel M.','Pedro L.','Henrique S.','Rafael B.'][i]}</b>　★★★★★<p>“${q}”</p></article>`).join('')
const control=$('#playback'), motion=matchMedia('(prefers-reduced-motion: reduce)')
let timer
function play(on){
  clearInterval(timer)
  timer=null
  control.textContent=on?t('Pausar|Pause|Pausar'):t('Reproduzir|Play|Reproducir')
  if(on)timer=setInterval(()=>{
    if(document.hidden||panel.open||r.matches(':focus-within')||matchMedia('(hover:hover)').matches&&r.matches(':hover'))return
    const end=r.scrollLeft+r.clientWidth>=r.scrollWidth-3
    r.scrollTo({left:end?0:r.scrollLeft+r.children[1].offsetLeft-r.firstChild.offsetLeft,behavior:motion.matches?'instant':'smooth'})
  },4800)
}
control.onclick=()=>play(!timer)
r.addEventListener('pointerdown',()=>play(false))
r.addEventListener('wheel',e=>{if(e.deltaX||e.shiftKey)play(false)},{passive:true})
r.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','End','Home'].includes(e.key))play(false)})
motion.addEventListener('change',()=>play(false))
play(!motion.matches)
}
function scrollHeader(){
  const h=$('header'), footer=$('footer'), actions=$('#shortcuts')
  let pivot=Math.max(0,scrollY), down=false
  function update(){
    const pos=Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight))
    const atFooter=footer.getBoundingClientRect().top<=innerHeight+8
    if(pos<=80){down=false;pivot=pos}
    else if(down){
      pivot=Math.max(pivot,pos)
      if(pivot-pos>=8){down=false;pivot=pos}
    }else{
      pivot=Math.min(pivot,pos)
      if(pos-pivot>=8){down=true;pivot=pos}
    }
    const lower=down&&!h.matches(':has(:focus-visible)')
    h.classList.toggle('gone',lower)
    h.classList.toggle('solid',pos>35)
    const hide=atFooter||!lower
    if(actions.inert!==hide)actions.inert=hide
    actions.classList.toggle('away',hide)
  }
  h.addEventListener('focusin',update)
  h.addEventListener('focusout',()=>requestAnimationFrame(update))
  addEventListener('scroll',update,{passive:true})
  addEventListener('resize',update)
  new ResizeObserver(update).observe(document.body)
  update()
}
if(inShop)shopPage()
else home()
