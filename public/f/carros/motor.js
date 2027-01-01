import {motores} from './motores.js?v=gt34'

export function abrirPeca(card,modelo,point,number,interno,place){
 const [x,y,name,description,source]=point
 const dados=motores[modelo.id]
 const motor=/^motor-[0-4]$/.test(interno)
 const zoom=`<div class="recorte"><img src="${modelo.frente}" alt="" style="left:${50-x*400/320}%;top:${50-y*360/180}%"></div>`
 const html=idx=>{
  const parte=dados.pecas[idx]
  const titulo=parte?.[0]||name
  const foto=parte?modelo.id+'-peca-'+(idx+1):interno
  const texto=parte?.[2]||description
  const imagem=foto?`<img class="interna" src="./fotos/${foto}.webp?v=gt34" alt="Ilustração de ${titulo}">`:zoom
  card.innerHTML=`<button class="sair" aria-label="Fechar detalhe">×</button>${imagem}<small>${modelo.completo} · 0${number}</small><h3>${titulo}</h3><p>${texto}</p>
  ${motor?`<nav aria-label="Peças do motor">${['Motor',...dados.pecas.map(p=>p[0])].map((label,k)=>`<button aria-label="${label}" title="${label}" aria-pressed="${idx===k-1}">${k?label:'Motor'}</button>`).join('')}</nav>`:''}
  <a target="_blank" rel="noopener" href="${source||modelo.ficha}">${foto?'Ilustração por IA · ':''}Lamborghini ↗</a>`
  card.querySelector('.sair').onclick=()=>document.querySelector('.pontos [aria-expanded=true]')?.click()
  card.querySelectorAll('nav button').forEach((btn,k)=>btn.onclick=e=>{
   e.stopPropagation()
   html(k-1)
   card.querySelectorAll('nav button')[k].focus({preventScroll:true})
  })
  place()
 }
 html(-1)
}
