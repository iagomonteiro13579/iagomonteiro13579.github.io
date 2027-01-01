// Planta e tour escolhem a mesma face para a cama. Uma janela fixa admite
// cabeceira baixa, mas portas de correr e passagens precisam permanecer livres.
export function cabeceira(nivel,ambiente){
  const [x,z,w,d]=ambiente.rect
  const opcoes=[
    ['esquerda',0,x,d],['direita',0,x+w,d],['frente',1,z,w],['fundo',1,z+d,w]
  ]
  let melhor=-Infinity, lado
  for(const [nome,eixo,pos,comprimento] of opcoes){
    let pontos=comprimento
    for(const v of nivel.vaos){
      if(v.de!==ambiente.id&&v.para!==ambiente.id)continue
      if(Math.abs(v.a[eixo]-pos)>.001||Math.abs(v.b[eixo]-pos)>.001)continue
      pontos-=v.tipo==='janela'||v.tipo==='vidro'?8:30
    }
    if(pontos>melhor){melhor=pontos;lado=nome}
  }
  return lado
}
