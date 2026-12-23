const state=JSON.parse(db.baraoState||'{"people":[],"res":[],"user":-1}'),persist=()=>db.baraoState=JSON.stringify(state)
const person=()=>state.people[state.user],today=new Date();today.setHours(0,0,0,0)
const states=texts(['Normal','Alta|High|Alta','Muito alta|Very high|Muy alta','Altíssima|Peak|Máxima','Lotado|Fully booked|Completo','Recesso|Holiday break|Receso','Fechado|Closed|Cerrado'])
let offset=0,draft
const dateLabel=d=>new Date(d).toLocaleDateString(locale,{day:'numeric',month:'short',year:'numeric'})
const time=i=>String(9+Math.floor(i/4)).padStart(2,'0')+':'+String(i%4*15).padStart(2,'0')
const barbers=['Gabriel','André'], any=t('Primeiro disponível|First available|Primero disponible')
function slots(d,i=6,b=-1,ignore=null){
const date=new Date(d),out=[]
if(date.getMonth()===0&&date.getDate()<=2)return [5,out]
if(!date.getDay())return [6,out]
let used=0
barbers.forEach((_,j)=>{
if(b>=0&&j!==b)return
let seed=date.getDate()*17+date.getMonth()*5+(date.getDate()%13===0?0:j*3)
if(date.getDate()===26)seed=5;let busy=Array.from({length:40},(_,k)=>k<([4,16,24,32,38,40,12,20,8][seed%9])||d+(540+k*15)*60000<Date.now())
state.res.forEach(r=>{if(r.id!==ignore&&r.d===d&&r.b===j)busy.fill(true,r.k,r.k+mins[r.i]/15)})
used+=busy.filter(Boolean).length
for(let k=0;k<=40-mins[i]/15;k++)if(!busy.slice(k,k+mins[i]/15).some(Boolean))out.push({k,b:j})
})
const ratio=used/(b<0?80:40)
return [out.length?+(ratio>=.4)+ +(ratio>=.6)+ +(ratio>=.8):4,out.sort((a,b)=>a.k-b.k)]
}
const legend=states.map((s,i)=>`<span><i class="d${i}"></i>${s}</span>`).join('')
function calendar(){
const key=$('#month').contains(document.activeElement) && document.activeElement.dataset.focus
$('#legend').innerHTML=legend
$('#month').innerHTML=month(offset,false)
if(key)($('#month').querySelector(`[data-focus="${key}"]:enabled`)||$('#month .row button:enabled'))?.focus({preventScroll:true})
}
function month(n,modal){
const first=new Date(today.getFullYear(),today.getMonth()+n,1),count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate()
const step=x=>`<button data-focus="month-${x}" aria-label="${x<0?prev:next}" ${n+x<0||n+x>12?'disabled':''} onclick="${modal?'draft.n+='+x+';choose()':'offset+='+x+';calendar()'}">${x<0?'←':'→'}</button>`
let html=`<div class="row">${step(-1)}<b aria-live="polite">${first.toLocaleDateString(locale,{month:'long',year:'numeric'})}</b>${step(1)}</div><div class="days">`+Array.from({length:7},(_,i)=>`<span>${new Date(2024,0,7+i).toLocaleDateString(locale,{weekday:'short'})}</span>`).join('')+'<i></i>'.repeat(first.getDay())
for(let j=1;j<=count;j++){
const d=+new Date(first.getFullYear(),first.getMonth(),j),s=modal?slots(d,draft.i,draft.pref,draft.id)[0]:slots(d,7)[0],label=dateLabel(d)+' · '+states[s]
html+=`<button title="${label}" aria-label="${label}" class="${d<today?'past':'d'+s}" ${d<today||s>=4?'disabled':''} onclick="${modal?'draft.d='+d+';choose()':'begin(0,'+d+')'}">${j}</button>`
}
return html+'</div>'+(modal?`<div class="legend">${legend}</div>`:'')
}
function begin(i,d=0,pref=-1,id=null){draft={i,d,pref,id,n:d?(new Date(d).getFullYear()-today.getFullYear())*12+new Date(d).getMonth()-today.getMonth():0};choose()}
const bookingFields={
  service:{label:t('Serviço|Service|Servicio'),items:names,
    symbol:'M8.6 7.5 20 19M8.6 16.5 20 5M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0'},
  barber:{label:t('Profissional|Barber|Profesional'),items:[any,...barbers],
    symbol:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0'}
}
const selectedIndex=key=>key==='service'?draft.i:draft.pref+1
function bookingField(key){
  const {label,items,symbol}=bookingFields[key]
  return `<button type="button" class="booking-field" data-focus="${key}" aria-haspopup="dialog" aria-expanded="false">
    ${icon(symbol)}<span><span class="field-label">${label}</span>${items[selectedIndex(key)]}</span>
    ${icon('M7 9l5-5 5 5M7 15l5 5 5-5')}
  </button>`
}
function openPicker(trigger){
  const key=trigger.dataset.focus
  const {label,items}=bookingFields[key]
  const current=selectedIndex(key)
  const picker=document.createElement('dialog')
  picker.className='booking-picker'
  picker.setAttribute('aria-labelledby','picker-title')
  picker.innerHTML=`<div class="pick-card">
    <div class="pick-head"><h3 id="picker-title">${label}</h3>
      <button type="button" aria-label="${close}">${icon('M6 6l12 12M18 6 6 18')}</button>
    </div>
    <div class="pick-list" role="listbox" aria-labelledby="picker-title">
      ${items.map((item,i)=>`<div role="option" aria-selected="${i===current}" tabindex="${i===current?0:-1}">
        ${icon('M4 12l5 5L20 6')}<span>${item}${key==='service'?`<span class="pick-time">${mins[i]} min</span>`:''}</span>
        ${key==='service'?`<span class="pick-price">${money(prices[i])}</span>`:''}
      </div>`).join('')}
    </div>
  </div>`
  const card=picker.firstElementChild
  const rows=Array.from(picker.querySelectorAll('[role=option]'))
  const mobile=matchMedia('(max-width:600px), (max-height:500px)')
  function position(){
    if(mobile.matches){card.removeAttribute('style');return}
    const rect=trigger.getBoundingClientRect()
    const width=Math.min(rect.width,innerWidth-32)
    card.style.width=width+'px'
    card.style.left=Math.max(16,Math.min(rect.left,innerWidth-width-16))+'px'
    card.style.top=Math.max(16,Math.min(rect.bottom+6,innerHeight-card.offsetHeight-16))+'px'
  }
  let index=current
  function highlight(i){
    rows[index].tabIndex=-1
    index=i
    rows[index].tabIndex=0
    rows[index].focus({preventScroll:true})
    rows[index].scrollIntoView({block:'nearest',behavior:'instant'})
  }
  function accept(i){
    picker.close()
    if(i===current)return
    if(key==='service')draft.i=i
    else draft.pref=i-1
    choose()
  }
  let search='',lastKey=0
  const normal=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()
  rows.forEach((row,i)=>{
    row.onclick=()=>accept(i)
    row.onkeydown=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return
      const positions={Home:0,End:rows.length-1,ArrowDown:Math.min(index+1,rows.length-1),ArrowUp:Math.max(index-1,0)}
      if(e.key in positions){e.preventDefault();highlight(positions[e.key])}
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();accept(i)}
      else if(e.key.length===1){
        search=(e.timeStamp-lastKey<650?search:'')+normal(e.key)
        lastKey=e.timeStamp
        const found=items.findIndex(s=>normal(s).startsWith(search))
        if(found>=0)highlight(found)
      }
    }
  })
  picker.querySelector('button').onclick=()=>picker.close()
  picker.onclick=e=>{if(e.target===picker)picker.close()}
  picker.onclose=()=>{
    removeEventListener('resize',position)
    trigger.setAttribute('aria-expanded','false')
    picker.remove()
  }
  trigger.focus({preventScroll:true})
  trigger.setAttribute('aria-expanded','true')
  document.body.append(picker)
  picker.showModal()
  position()
  highlight(current)
  addEventListener('resize',position)
}
function choose(){
let {i,d,pref,id}=draft
const free=d?slots(d,i,pref,id)[1]:[]
show(book,`<small>${d?'02':'01'} / 03</small><p>${unit} · ${mins[i]} min · ${money(prices[i])}</p><div class="booking-fields">${bookingField('service')}${bookingField('barber')}</div>`+(d?`<button class="back" data-entry onclick="draft.d=0;choose()">← ${dateLabel(d)}</button><div class="times">${free.filter((x,j)=>!j||free[j-1].k!==x.k).map(x=>`<button onclick="draft.k=${x.k};draft.b=${x.b};review()">${time(x.k)}</button>`).join('')||`<p class="no-times" role="status">${t('Sem horários para esta seleção. Escolha outro dia ou serviço.|No times for this selection. Choose another day or service.|No hay horarios para esta selección. Elige otro día o servicio.')}</p>`}</div>`:month(draft.n,true))+`<p>${demo}</p>`)
panel.querySelectorAll('.booking-field').forEach(field=>{
  field.onclick=()=>openPicker(field)
  field.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openPicker(field)}
  }
})
}
const cancel=t('Cancelar|Cancel|Cancelar'),edit=t('Remarcar|Reschedule|Cambiar cita'),again=t('Repetir corte|Book again|Repetir servicio')
function summary(r){return `<p>${names[r.i]} · ${barbers[r.b]}<br>${dateLabel(r.d)} · ${time(r.k)} · ${mins[r.i]} min<br>${money(prices[r.i])} · ${unit}</p>`}
function review(){
if(!person())return auth(true)
show(book,'<small>03 / 03</small>'+summary(draft)+`<label>${t('Como você prefere? (opcional)|Your preferences (optional)|Preferencias (opcional)')}<input id="note" maxlength="140" value="${safe(person().note||'')}"></label><p>${demo}</p><button class="primary" onclick="reserve()">${t('Confirmar horário|Confirm appointment|Confirmar cita')}</button><button class="back" onclick="choose()">← ${agenda}</button>`)
}
function reserve(){
let {d,i,b,k,id}=draft
if(!slots(d,i,b,id)[1].some(x=>x.k===k))return choose()
person().note=$('#note').value
state.res=state.res.filter(x=>x.id!==id)
state.res.push({d,i,b,k,id:Date.now(),user:state.user});persist();calendar()
show(t('Agendamento simulado|Booking simulated|Reserva simulada'),summary(draft)+`<p>${demo}</p><button class="primary" onclick="profile()">${account}</button>`)
}
function auth(resume=false){
 const name=t('Visitante|Guest|Visitante')
 if(!state.people.length)state.people.push({name,email:'Demo'})
 state.user=0;persist();resume?review():profile()
}
function profile(){
if(!person())return auth()
const mine=state.res.filter(r=>r.user===state.user).sort((a,b)=>a.d-b.d||a.k-b.k)
show(account,`<p>${safe(person().name)} · ${safe(person().email)}</p><label>${t('Meu corte|My haircut|Mi corte')}<input maxlength="140" value="${safe(person().note||'')}" onchange="person().note=this.value;persist()"></label>`+mine.map(r=>`<div class="appointment">${summary(r)}<button onclick="begin(${r.i},0,${r.b})">${again}</button> ${r.d+(540+r.k*15)*60000>Date.now()?`<button onclick="begin(${r.i},0,${r.b},${r.id})">${edit}</button><button onclick="removeBooking(${r.id})">${cancel}</button>`:''}</div>`).join('')+`<button class="primary" onclick="begin(0)">${book}</button><button class="back" onclick="state.user=-1;persist();panel.close()">${t('Sair|Sign out|Salir')}</button>`)
}
function removeBooking(id){show(cancel+'?',summary(state.res.find(x=>x.id===id))+`<button class="primary" onclick="state.res=state.res.filter(x=>x.id!==${id});persist();calendar();profile()">${t('Confirmar cancelamento|Confirm cancellation|Confirmar cancelación')}</button><button class="back" onclick="profile()">← ${account}</button>`)}
