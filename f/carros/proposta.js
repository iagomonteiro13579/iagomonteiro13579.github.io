const painel = document.querySelector('#painel')
const corpo = painel.querySelector('#conteudo')
const buscar = s => painel.querySelector(s)
const seta = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const check = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg>'
const x = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>'
const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
document.querySelectorAll('.fechar').forEach(b=>b.innerHTML=x)
document.querySelector('.proposta span').innerHTML=seta
painel.addEventListener('close',()=>painel.classList.remove('oferta'))

// Demonstração. Substituir por DDI, DDD e número, apenas dígitos.


export function iniciarProposta(modelo, salvar){
  const opcoes = ['À vista','Financiamento']
  let pagamento = opcoes[0], troca = false
  const foto = modelo.frente
  painel.classList.add('oferta')
  corpo.innerHTML = `<div class="retrato">
    <img alt="" src="${foto}">
    <div><small>Lamborghini</small><strong>${modelo.completo}</strong>
    <span>${modelo.motor}　·　${modelo.cv} cv</span></div></div>
    <div class="passos">
      <small id="progresso"></small>
      <div class="trilho" aria-hidden="true"></div>
      <div id="passo"></div>
    </div>`
  const passo = buscar('#passo')
  function desenhar(n,titulo,conteudo){
    buscar('#progresso').textContent = ['01 / 02　 Opções','02 / 02　 Revisão','Perfil de teste'][n]
    buscar('.trilho').classList.toggle('completo',n>0)
    passo.innerHTML='<h2 id="assunto" tabindex="-1">'+titulo+'</h2>'+conteudo
    if(!painel.open) painel.showModal()
    painel.scrollTop=0
    buscar('#assunto').focus({preventScroll:true})
    if(!reduzir.matches) passo.animate([{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
  }
  function escolher(){
    desenhar(0,'Simule sua proposta',`
      <fieldset><legend>Forma de pagamento</legend>
        ${opcoes.map(op=>`<label><input type="radio" name="modo" value="${op}" ${op===pagamento?'checked':''}>${op}</label>`).join('')}
      </fieldset>
      <label class="chave">Incluir veículo na troca<input type="checkbox" role="switch" ${troca?'checked':''}></label>
      <p>Simulação local, sem envio de dados à loja.</p>
      <button class="seguir" id="revisar">Revisar proposta ${seta}</button>`)
    buscar('#revisar').onclick=()=>{
      pagamento=buscar('input[name="modo"]:checked').value
      troca=buscar('input[type="checkbox"]').checked
      revisar()
    }
  }
  function revisar(){
    const contato = '<small class=aviso>Simulação local. Nenhuma proposta será enviada.</small>'
    desenhar(1,'Confira sua proposta',`
      <div class="recibo">
      <div>Pagamento<b>${pagamento}</b></div>
      <div>Veículo na troca<b>${troca?'Sim':'Não'}</b></div>
      <div>Preço<b>Sob consulta</b></div>
      </div>
      ${contato}
      <button class="seguir" id="salvar">Salvar simulação ${check}</button>
      <button id="editar">Editar escolhas</button>`)
    buscar('#editar').onclick=escolher
    buscar('#salvar').onclick=()=>{
      salvar(modelo.completo+' · '+pagamento+(troca?' · Com troca':' · Sem troca'))
      desenhar(2,'Simulação salva',`
        <div class="confirmado">${check}</div>
        <p>Consulte sua escolha em Minha conta até sair do perfil de teste ou recarregar esta página.</p>
        ${contato}
        <button class="seguir" id="concluir">Voltar ao modelo ${seta}</button>`)
      buscar('#concluir').onclick=()=>painel.close()
    }
  }
  escolher()
}


