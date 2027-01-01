const figures=[[895,90,93],[1300,145,149],[1254,136,143],[895,87,91],[895,90,93],[350,34,35],[999,210,113],[999,218,113],[999,215,120]]
const views=['Perspectiva','Perfil','Traseira']
const gallery=document.querySelector('#estudio')
const lightbox=document.querySelector('#ampliacao')
let angle=0
function loadStudio(i){
 const [name,version,,description]=bikes[i]
 const [cc,hp,nm]=figures[i]
 gallery.innerHTML=`<div><button class="enlarge" aria-label="Ampliar imagem"><img><span>Ampliar ↗</span></button><div class="angles">${views.map((label,j)=>`<button><img src="${asset(i,j)}" alt="">${label}</button>`).join('')}</div></div>
 <article><small>BMW Motorrad · ${version}</small><h2>${name}</h2><p>${description}</p>
 <dl>${[['Cilindrada',cc+' cm³'],['Potência',hp+' cv'],['Torque',nm+' Nm'],['Câmbio',i===5?'CVT':'Manual · 6 marchas']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <a href="${sheets[i]}" target="_blank" rel="noopener">Ficha BMW ↗</a><p class="credit">Imagens ilustrativas geradas por IA. Dados do modelo de referência. ${i===6||i===7?"Áudio de referência da BMW de 2022.":""}</p></article>`
 gallery.querySelectorAll('.angles button').forEach((btn,j)=>btn.onclick=()=>displayAngle(j))
 gallery.querySelector('.enlarge').onclick=()=>lightbox.showModal()
 displayAngle(0)
}
function asset(i,j){return j?i+'-vista-'+j+'.webp?v=gt34':i+'.webp'}
function displayAngle(j){
 angle=(j+3)%3
 for(const img of [gallery.querySelector('.enlarge img'),lightbox.querySelector('img')]){
  img.src=asset(current,angle)
  img.alt=bikes[current][0]+' · '+views[angle]
 }
 gallery.querySelectorAll('.angles button').forEach((b,k)=>b.setAttribute('aria-pressed',k===angle))
}
lightbox.onclick=e=>{
 if(e.target===lightbox||e.target.closest('.exit'))lightbox.close()
 else if(e.target.dataset.step)displayAngle(angle+Number(e.target.dataset.step))
}
document.addEventListener('keydown',e=>{
 if((lightbox.open||gallery.contains(e.target))&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.stopPropagation()
  displayAngle(angle+(e.key==='ArrowRight'?1:-1))
 }
},true)
