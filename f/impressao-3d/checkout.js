import {packs,total,items,colors,materials,finishes} from './catalog.mjs'
const money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
function choiceGroup(title, name, choices, selected) {
  return `<fieldset class="pack-options"><legend>${title}</legend>
    <div class="choices">${choices
      .map(
        ([value, label, fee]) => `<label>
      <input type="radio" name="${name}" value="${value}" ${value === selected ? "checked" : ""}>
      <span>${label}${fee ? `<i>+ ${money(fee)}</i>` : ""}</span></label>`,
      )
      .join("")}</div></fieldset>`;
}
export function packaging(selected = 0, showPrice = false) {
  return choiceGroup(
    "Embalagem",
    "pack",
    packs.map((label, i) => [i, label, showPrice && total([], i)]),
    selected,
  );
}

const copy={
 pt:['Demonstração local. Não há cobrança nem envio de dados.','Revisar pedido','Concluir simulação','Voltar à coleção','Favoritar','Nos favoritos'],
 en:['Local demo. No charges or data submissions.','Review order','Finish demo','Back to collection','Save favorite','Saved'],
 es:['Demostración local. Sin cobros ni envío de datos.','Revisar pedido','Finalizar simulación','Volver a la colección','Guardar favorito','En favoritos']
}
const words={
 pt:['Simulação sem cobrança ou envio. Use um CEP de exemplo.','Calcular frete','Digite 8 números para simular o CEP.','Econômico','Expresso','dias úteis','Revisar pedido','Produtos e embalagem','Frete ilustrativo','Total','Finalizar como visitante','Cartão','Concluir simulação','Compra simulada','Nenhuma cobrança ou entrega será realizada.','Voltar à coleção','Escolha o pagamento simulado','Exemplo','Sem cadastro','Seu último pedido'],
 en:['Demo only. No payment or shipping. Use a sample Brazilian postal code.','Estimate shipping','Enter an 8-digit postal code.','Economy','Express','business days','Review order','Items and packaging','Sample shipping','Total','Guest checkout','Card','Complete demo','Demo completed','No charges or deliveries will be made.','Back to collection','Choose a simulated payment method','Example','No account needed','Your last order'],
 es:['Simulación sin cobros ni envíos. Usa un código postal de ejemplo.','Calcular envío','Escribe un código postal de 8 dígitos.','Económico','Exprés','días hábiles','Revisar pedido','Productos y embalaje','Envío simulado','Total','Finalizar como visitante','Tarjeta','Finalizar simulación','Compra simulada','No se realizará ningún cobro ni entrega.','Volver a la colección','Elige un pago simulado','Ejemplo','Sin registro','Tu último pedido']
}
const text=()=>words[document.documentElement.lang.slice(0,2)]||words.pt
let shipping=null, receipt=null, payment='pix',view
document.addEventListener('forma:language',()=>{if(view?.root.isConnected)view.draw()})
function bind(root,draw){view={root,draw};draw()}
function rates(lines){
 const units=lines.reduce((sum,x)=>sum+x.qty,0)
 const zone=shipping.zone
 const slow=1090+zone*400+Math.max(0,units-1)*150
 return [['economy',slow,5+zone],['express',slow+950,2+zone]]
}
function summary(lines,pack){
 const t=text(),sub=total(lines,pack)
 const [mode,fee,days]=rates(lines).find(x=>x[0]===shipping.mode)
 return `<div class="bill">
 <div>${t[7]}<b>${money(sub)}</b></div>
 <div>${t[8]} · ${t[mode==='express'?4:3]}<b>${money(fee)}</b></div>
 <div>${t[9]}<b data-total="${sub+fee}">${money(sub+fee)}</b></div>
 </div>`
}
export function cartUI(root,lines,pack){
 bind(root,()=>{
 const t=text()
 root.innerHTML=`<section class="demo-check">
 <small>02 / 03 · ${t[8]}</small><p>${t[0]}</p>
 <form id="frete" novalidate><label for="cep">CEP · ${t[17]} 88000-000</label>
 <div class="zip"><input id="cep" inputmode="numeric" maxlength="9" autocomplete="off" placeholder="88000-000" aria-describedby="zip-msg">
 <button>${t[1]}</button></div><span role="alert" id="zip-msg"></span></form>
 <div id="delivery" aria-live="polite"></div></section>`
 const form=root.querySelector('form'),input=form.querySelector('input'),msg=form.querySelector('#zip-msg'),panel=root.querySelector('#delivery')
 input.value=shipping?.zip||''
 const paint=()=>{
 panel.innerHTML=shipping?`<div class="pay-options">${rates(lines).map(([key,cost,days],i)=>`<button type="button" data-rate="${key}" aria-pressed="${shipping.mode===key}"><b>${t[3+i]} · ${money(cost)}</b><span>${days}–${days+2} ${t[5]}</span></button>`).join('')}</div>${summary(lines,pack)}<a id="advance" class="btn prime" href="#confirmacao">${t[6]}</a>`:''
 panel.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{shipping.mode=b.dataset.rate;paint();panel.querySelector('[aria-pressed=true]').focus({preventScroll:true})})
 }
 input.oninput=()=>{shipping=null;msg.textContent='';input.removeAttribute('aria-invalid');paint()}
 form.onsubmit=e=>{
 e.preventDefault()
 const cep=input.value.trim()
 if(!/^\d{5}-?\d{3}$/.test(cep)||/^0{5}-?000$/.test(cep)){msg.textContent=t[2];input.setAttribute('aria-invalid','true');input.focus();return}
 // Ilustrativo: faixa de CEP e quantidade, sem consulta externa.
 const zone=cep.startsWith('88')?0:['8','9','0','1'].includes(cep[0])?1:['2','3','7'].includes(cep[0])?2:3
 shipping={zip:cep,zone,mode:'economy'}
 paint()}
 paint()
 })
}
function showReceipt(root){
 bind(root,()=>{const t=text()
 root.innerHTML=`<section class="demo-check" id="receipt"><small>${t[13]}</small><h2>${receipt.number}</h2><p>${t[14]}</p><div class="bill"><div>${receipt.payment==='pix'?'Pix':t[11]}<b>${money(receipt.amount)}</b></div></div><a href="#colecao" class="btn prime">${t[15]}</a></section>`
 })
}
export function confirmation(root,lines,pack,complete){
 if(!lines.length||!shipping){location.replace('#sacola');return}
 bind(root,()=>{
 const t=text()
 root.innerHTML=`<section class="demo-check"><small>03 / 03 · ${t[18]}</small>
 <h2>${t[10]}</h2>
 ${lines.map(x=>`<p>${x.qty} × ${items[x.id][0]} · ${colors[x.color]} · ${materials[x.mat]} · ${finishes[x.finish]}</p>`).join('')}
 <p>${packs[pack]} · CEP ${shipping.zip}</p>
 ${summary(lines,pack)}<h3>${t[16]}</h3>
 <div class="pay-options">${['pix','card'].map((key,i)=>`<button type="button" data-pay="${key}" aria-pressed="${key===payment}">${i?t[11]:'Pix'}</button>`).join('')}</div>
 <p>${t[14]}</p><button class="btn prime" id="finish">${t[12]}</button></section>`
 root.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{payment=b.dataset.pay;root.querySelectorAll('[data-pay]').forEach(o=>o.setAttribute('aria-pressed',o===b))})
 root.querySelector('#finish').onclick=e=>{
 e.target.disabled=true
 receipt={number:'DEMO-'+String(Date.now()).slice(-6),payment,amount:total(lines,pack)+rates(lines).find(x=>x[0]===shipping.mode)[1]}
 shipping=null;payment='pix';complete()
 }
 })
}
export function account(root){
 if(receipt)return showReceipt(root)
 bind(root,()=>{const t=text();root.innerHTML=`<section class="demo-check"><h2>${t[18]}</h2><p>${t[14]}</p><a class="btn prime" href="#colecao">${t[15]}</a></section>`})
}

const favorites=new Set()
export function favorite(el,i){
 function update(){const on=favorites.has(i);el.setAttribute('aria-pressed',String(on));el.textContent=(on?'♥ ':'♡ ')+(copy[document.documentElement.lang.slice(0,2)]||copy.pt)[on?5:4]}
 el.onclick=()=>{if(favorites.has(i))favorites.delete(i);else favorites.add(i);update()}
 update()
}
