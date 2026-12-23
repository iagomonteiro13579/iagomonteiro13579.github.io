// Simulação local do Clube Grão. Nenhuma transação ou autenticação real.
const club = (() => {
 const key='grao-clube-v1'
 const eligible=[0,1,5]
 const target=10
 const pad=n=>String(n).padStart(2,'0')
 const dateKey=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
 const today=()=>dateKey(new Date())
 const short=s=>s.split('-').reverse().join('/')
 const monthKey=()=>today().slice(0,7)
 const newCard=()=>({number:String(Math.floor(100000+Math.random()*900000)),sales:[],gifts:[],choice:null,serial:0})
 let state=JSON.parse(localStorage.getItem(key)||'null')||newCard()
 let month=monthKey(),day=today(),screen='calendar',message='',verified=false
 const save=()=>localStorage.setItem(key,JSON.stringify(state))
 const balance=()=>state.sales.filter(s=>s.paid).length-target*state.gifts.length
 const tickets=()=>Math.floor(balance()/target)
 const available=()=>tickets()-(state.hold?1:0)
 const duration=5*60*1000
 const maxAttempts=5
 let timer
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 function issueCode(){
  const bytes=crypto.getRandomValues(new Uint8Array(8))
  const code=Array.from(bytes,b=>alphabet[b%alphabet.length]).join('')
  state.hold={code,id:state.choice,expires:Date.now()+duration,attempts:0}
  state.choice=null
  save()
 }
 function release(note){
  state.hold=null
  save()
  message=note+' O ticket voltou ao seu saldo.'
  screen='calendar';verified=false
 }
 function sync(){
  state=JSON.parse(localStorage.getItem(key)||'null')||state
  if(state.hold&&Date.now()>=state.hold.expires){
   release('O código expirou.')
   return false
  }
  return true
 }
 function remaining(){
  const seconds=Math.max(0,Math.ceil((state.hold.expires-Date.now())/1000))
  return pad(Math.floor(seconds/60))+':'+pad(seconds%60)
 }
 function tick(){
  if(!modal.open||view!=='club'||!state.hold)return clearInterval(timer)
  if(Date.now()>=state.hold.expires){
   sync()
   return draw()
  }
  panel.querySelectorAll('[data-countdown]').forEach(el=>el.textContent=remaining())
 }
 const countdown=()=>'<time data-countdown role="timer">'+remaining()+'</time>'
 const ticketCount=()=>'<span class="ticket-count">'+available()+(available()===1?' ticket disponível':' tickets disponíveis')+'</span>'
 const pending=()=>state.sales.filter(s=>!s.paid)
 const cardNumber=()=>state.number.slice(0,3)+' '+state.number.slice(3)
 const button=(cmd,text,cls='')=>`<button type="button" class="${cls}" data-club="${cmd}">${text}</button>`
 const chocolate=`<svg aria-hidden="true" viewBox="0 0 26 32" class="bar-icon">
  <g transform="rotate(21 13 16)">
  <rect x="4" y="2" width="18" height="28" rx="2" fill="#422212"/>
  ${[0,1,2,3,4,5].map(i=>`<g transform="translate(${5+i%2*8} ${3+9*Math.floor(i/2)})"><rect width="7.7" height="8.4" rx="1" fill="#713516"/><path d="M.4 8V.4H7L5.8 1.8H2V6.5Z" fill="#e99a50"/><rect x="1.8" y="1.8" width="4" height="4.8" fill="#a85627"/></g>`).join('')}
  <path d="M3 18Q10 20 23 15V30H3Z" fill="#fcc554"/><path d="M3 18Q11 20 23 15L23 18Q12 23 3 21Z" fill="#fff1b7"/><path d="M3 28h20v2H3z" fill="#cc731f"/>
  <ellipse cx="13" cy="24.6" rx="2" ry="3.1" fill="#542915" transform="rotate(38 13 24)"/></g></svg>`
 // Usa exatamente o símbolo do cabeçalho, sem a tipografia.
 function ticket(){
  const mark=document.querySelector('header .logo svg').outerHTML
  return `<span class="gold-ticket" aria-hidden="true"><span>${mark}</span></span>`
 }
 function prizeButton(){
  return `<button class="claim" data-club="prize">
    ${ticket()}<span><strong>${state.hold?'1 reservado · '+countdown():'Bebida grátis'}</strong>
    <span>${state.hold?'Ver código':state.choice===null?'Escolher bebida':'Ver meu resgate'} →</span></span>
   </button>`
 }
 function card(){
  const progress=balance()%target
  return `<section class="member-card"><div class="spread"><span>Clube Grão</span><b>${cardNumber()}</b></div>
   <div class="balance spread"><span><strong>${progress}</strong> / 10</span>${ticketCount()}</div>
   <div class="stamps" aria-hidden="true">${Array.from({length:target},(_,i)=>`<i class="${i<progress?'stamped':''}">${chocolate}</i>`).join('')}</div>
   ${tickets()?prizeButton():'A cada 10 pagamentos, uma bebida com chocolate grátis.'}</section>`
 }
 function calendar(){
  const [y,m]=month.split('-').map(Number)
  const start=new Date(y,m-1,1)
  const title=start.toLocaleDateString(document.documentElement.lang,{month:'long',year:'numeric'})
  let cells='<span></span>'.repeat(start.getDay())
  const now=today()
  for(let d=1;d<=new Date(y,m,0).getDate();d++){
   const date=month+'-'+pad(d)
   const count=state.sales.filter(s=>s.date===date&&s.paid).length
   const waiting=state.sales.filter(s=>s.date===date&&!s.paid).length
   const label=short(date)+', '+count+' pagamento(s) confirmado(s), '+waiting+' pendente(s)'
   cells+=`<button data-club="date:${date}" aria-label="${label}" ${date===now?'aria-current="date"':''} ${date>now?'disabled':''} class="cal-day ${count?'earned':''} ${waiting?'waiting':''}"><span>${d}</span>${count?chocolate:''}${count>1?'<b>×'+count+'</b>':''}</button>`
  }
  return `<div class="month-line spread"><button data-club="previous" aria-label="Mês anterior">‹</button><b>${title}</b><button data-club="next" aria-label="Próximo mês" ${month>=monthKey()?'disabled':''}>›</button></div>
  <div class="month-grid">${['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(n=>'<b>'+n+'</b>').join('')}${cells}</div>
  <div class="legend">${chocolate} Confirmado <i></i> Pendente ${button('today','Hoje')}</div>`
 }
 function listEntry(s,staff){
  return `<div class="sale"><div><strong>Compra #${s.id} · ${short(s.date)}</strong><div>${s.order?s.order.map(x=>x.quantity+' × '+products[x.id].name).join(', ')+' · '+money(s.total):'No balcão'}</div></div>
    ${s.paid?'<b>+1 ponto</b>':staff?'<div class="verify-actions">'+button('pay:'+s.id,'Confirmar pagamento','solid')+button('reject:'+s.id,'Recusar')+'</div>':button('cancel:'+s.id,'Cancelar','under')}</div>`
 }
 function history(){
  return state.gifts.slice().reverse().map(g=>`<div class="sale"><div><strong>${products[g.id].name}</strong><div>Resgate em ${short(g.date)} · R$ 0,00</div></div><b>1 ticket usado</b></div>`).join('')
 }
 function drink(id){
  const p=products[id]
  return `<div class="voucher"><div class="sale">${photo(p.id)}<div><strong>${p.name}</strong><div>${p.size} · <s>${money(p.price)}</s> <b>R$ 0,00</b></div></div></div></div>`
 }
 function prize(){
  const top='<div class="ticket-display">'+ticket()+'</div>'
  if(state.hold){
   const {code,id}=state.hold
   return top+`<div class="pickup"><small>Código de resgate</small>
     <strong class="pickup-code">${code.slice(0,4)} ${code.slice(4)}</strong>
     <span>Válido por ${countdown()}</span></div>`+drink(id)+
    '<p>Mostre o código à gerente. Se o tempo acabar sem uso, o ticket volta ao seu saldo.</p>'+
    button('manager','Validar como gerente →','solid')+button('release','Cancelar e devolver ticket','under')
  }
  if(eligible.includes(state.choice))return top+'<small>Retirada no balcão</small><h3>Usar um ticket</h3>'+drink(state.choice)+
    '<p>Gere o código quando estiver no caixa. Um ticket ficará reservado por 5 minutos.</p>'+
    button('issue','Gerar código de resgate','solid')+button('undo','Trocar bebida','under')
  return top+ticketCount()+'<h3>Bebida grátis</h3><p>Escolha uma bebida com chocolate para trocar por um ticket.</p>'+
    eligible.map(id=>`<button class="drink-option" data-club="choose:${id}">${photo(id)}<span><strong>${products[id].name}</strong><br>${products[id].size} · <s>${money(products[id].price)}</s> <b>R$ 0,00</b></span><span>→</span></button>`).join('')
 }
 function manager(){
  return '<small>Área da gerente · Simulação</small><h3>Validar ticket</h3>'+
   (state.hold?drink(state.hold.id)+'<p>Confira a bebida e digite o código do cliente. Ao validar, você usa um ticket e libera a bebida grátis.</p>'+
    '<form id="validate-ticket"><label for="pickup-input">Código de resgate</label><input id="pickup-input" required autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="12" placeholder="XXXX XXXX"><span role="alert"></span><button class="solid">Validar e liberar bebida</button></form>'+
    '<div class="spread">'+button('prize','Voltar ao código','under')+'<span>Expira em '+countdown()+'</span></div>':
    '<p>Nenhum código ativo neste cartão.</p>')
 }
 function validate(e){
  e.preventDefault()
  const code=$('#pickup-input').value.toUpperCase().replace(/[\s-]/g,'')
  const expected=state.hold?.code
  if(!sync())return draw()
  const hold=state.hold
  if(!hold||hold.code!==expected||tickets()<1||!eligible.includes(hold.id)){
   screen='calendar';message='Este resgate não está mais disponível.'
   return draw()
  }
  if(code!==hold.code){
   if(++hold.attempts>=maxAttempts){
    release('Código cancelado após cinco tentativas incorretas.')
    return draw()
   }
   save()
   const left=maxAttempts-hold.attempts
   e.target.querySelector('[role=alert]').textContent='Código inválido. '+(left===1?'Resta 1 tentativa.':'Restam '+left+' tentativas.')
   $('#pickup-input').select()
   return
  }
  state.gifts.push({id:hold.id,date:today()})
  state.hold=null
  save()
  screen='success';verified=false
  message='Código validado. 1 ticket usado.'
  draw()
 }
 function body(){
  const count=pending().length
  if(screen==='calendar')return card()+`<p>Toque no dia da compra. Cada pagamento confirmado pelo caixa vale um tablete, inclusive no mesmo dia.</p>`+calendar()+
   button('cash',count?'Área do caixa · '+count+(count===1?' pendência':' pendências'):'Área do caixa →','solid')+
   '<div class="spread links">'+button('history','Meu histórico','under')+button('date:'+today(),'Registrar hoje +','under')+'</div>'
  if(screen==='day'){
   const sales=state.sales.filter(s=>s.date===day)
   return `<small>Dia da compra</small><h3>${short(day)}</h3><p>Registre um pagamento por vez. O ponto entra depois que o caixa conferir a compra.</p>`+
    sales.map(s=>listEntry(s,false)).join('')+
    button('request',sales.length?'Registrar outra compra':'Registrar compra','solid')+
    (count?button('cash','Apresentar ao caixa →','under'):'')
  }
  if(screen==='history')return '<h3>Meu histórico</h3>'+card()+
   '<h4>Compras</h4>'+(state.sales.slice().reverse().map(s=>listEntry(s,false)).join('')||'<p>Nenhuma compra registrada.</p>')+
   '<h4>Resgates</h4>'+(history()||'<p>Nenhum resgate.</p>')
  if(screen==='prize')return tickets()?prize():card()
  if(screen==='manager')return manager()
  if(screen==='success')return '<small>Retirada no balcão</small><h3>Bebida liberada</h3>'+drink(state.gifts.at(-1).id)+ticketCount()+button('back','Voltar ao calendário','solid')
  if(screen==='cash'&&!verified)return `<small>Área do caixa · Simulação</small><h3>Conferir cartão</h3>
   <p>Confira o número apresentado pelo cliente e a compra no caixa antes de liberar o ponto.</p>
   <div class="member-card"><div class="spread"><span>Clube Grão</span>${chocolate}</div><div class="code">${cardNumber()}</div>Cartão deste navegador</div>
   <form id="verify"><label for="member">Número do cartão</label><input id="member" inputmode="numeric" required autocomplete="off" placeholder="000 000" maxlength="7"><span role="alert"></span><button class="solid">Conferir cartão</button></form>`+button('manager','Gerente · Validar ticket →','under')
  if(screen==='cash')return `<small>Área do caixa · Simulação</small><h3>Cartão ${cardNumber()}</h3>`+ticketCount()+'<p>Confirme apenas pagamentos concluídos.</p>'+
    (count?pending().map(s=>listEntry(s,true)).join(''):'<p>Sem pagamentos pendentes.</p>')+
    (state.hold?button('manager','Gerente · Validar ticket →','under'):tickets()?prizeButton():'')+button('back','Voltar ao calendário','solid')
 }
 function draw(focus){
  panel.innerHTML=`<div class="club-top">${screen==='calendar'?'<h3>Fidelidade</h3>':button('back','← Minha fidelidade','under')}</div>
   <div aria-live="polite" class="club-note">${message}</div>${body()}
   <p class="demo-note">Demonstração local. A validação e os resgates ficam apenas neste navegador.</p>`
  modal.scrollTop=0
  clearInterval(timer)
  if(state.hold)timer=setInterval(tick,500)
  if($('#validate-ticket'))$('#validate-ticket').onsubmit=validate
  const form=$('#verify')
  if(form)form.onsubmit=e=>{
   e.preventDefault()
   if($('#member').value.replace(/\s/g,'')!==state.number){
    form.querySelector('[role=alert]').textContent='Cartão não encontrado. Confira os seis números.'
    return
   }
   verified=true;message='Cartão conferido.';draw()
  }
  if(focus)panel.querySelector('[data-club="'+focus+'"]')?.focus({preventScroll:true})
 }
 function addSale(date,order){
  const sale={id:++state.serial,date,paid:false}
  if(order){
   sale.order=order
   sale.total=order.reduce((a,x)=>a+products[x.id].price*x.quantity,0)
  }
  state.sales.push(sale)
  save()
 }
 function open(){
  month=monthKey();message='';screen='calendar'
  sync()
  save()
  verified=false
  view='club'
  modal.classList.remove('product')
  modal.setAttribute('aria-label','Fidelidade Grão')
  panel.dataset.view='club'
  draw()
  if(!modal.open)modal.showModal()
 }
 function checkout(){
  if(!cart.length)return
  open()
  const order=cart.map(({id,quantity})=>({id,quantity}))
  const existing=pending().find(s=>JSON.stringify(s.order)===JSON.stringify(order))
  if(!existing)addSale(today(),order)
  screen='cash'
  message=existing?'Essa sacola já aguarda confirmação.':'Sacola enviada para conferência. Um pagamento vale um ponto.'
  draw()
 }
 panel.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-club]')
  if(!trigger||view!=='club')return
  const [cmd,value]=trigger.dataset.club.split(':')
  const id=Number(value)
  let focus
  message=''
  if(!sync())return draw()
  if(cmd==='previous'||cmd==='next'){
   const [y,m]=month.split('-').map(Number)
   const next=dateKey(new Date(y,m-1+(cmd==='next'?1:-1),1)).slice(0,7)
   if(next<=monthKey())month=next
   focus=cmd==='next'&&month===monthKey()?'previous':cmd
  }else if(cmd==='today')month=monthKey()
  else if(cmd==='date'&&value<=today()){day=value;month=value.slice(0,7);screen='day'}
  else if(cmd==='request'&&screen==='day'&&day<=today()){
   addSale(day)
   screen='calendar'
   message='Compra registrada em '+short(day)+'. Falta o caixa confirmar.'
  }else if(cmd==='cash'){screen='cash';verified=false}
  else if(cmd==='back'){screen='calendar';verified=false}
  else if(cmd==='history')screen='history'
  else if(cmd==='prize'&&balance()>=target){screen='prize';verified=false}
  else if(cmd==='choose'&&!state.hold&&eligible.includes(id)&&available()>0){state.choice=id;save()}
  else if(cmd==='undo'){state.choice=null;save()}
  else if(cmd==='issue'&&screen==='prize'&&!state.hold&&available()>0&&eligible.includes(state.choice))issueCode()
  else if(cmd==='release'&&state.hold)release('Código cancelado.')
  else if(cmd==='manager'){screen='manager';verified=false}
  else if(cmd==='pay'||cmd==='cancel'||cmd==='reject'){
   const sale=pending().find(s=>s.id===id)
   if(!sale||(cmd!=='cancel'&&(!verified||screen!=='cash')))return draw()
   if(cmd==='pay'){
    sale.paid=true
    if(sale.order&&JSON.stringify(cart)===JSON.stringify(sale.order)){cart=[];update()}
    month=sale.date.slice(0,7)
    message='Pagamento #'+id+' confirmado. +1 tablete'+(balance()%target===0?' · Você ganhou um ticket dourado!':'.')
   }else{
    state.sales=state.sales.filter(s=>s.id!==id)
    message=cmd==='cancel'?'Solicitação cancelada.':'Pagamento recusado. Nenhum ponto adicionado.'
   }
   save()
  }
  draw(focus)
 })
 window.addEventListener('storage',e=>{
  if(e.key===key&&e.newValue){
   if(modal.open&&view==='club'){
    verified=false;screen='calendar';message='Cartão atualizado.'
    sync();draw()
   }
  }
 })
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&modal.open&&view==='club')tick()})
 modal.addEventListener('close',()=>clearInterval(timer))
 return {open,checkout}
})()
if(location.hash==='#fidelidade')club.open()
window.addEventListener('hashchange',()=>{if(location.hash==='#fidelidade')club.open()})
modal.addEventListener('close',()=>{
 if(location.hash==='#fidelidade')history.replaceState(null,'',location.pathname+location.search+'#colecao')
})

