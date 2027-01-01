// Tudo em metros na orientação da planta. Os centros dos objetos em Three.js usam -Z.
export function navegacao(andares,obstaculos) {
  const grupos=andares.map(()=>[])
  for(const o of obstaculos) if(!andares[o.andar].rep) grupos[andares[o.andar].index].push(o)
  function livre(nivel,x,z,margem=.17) {
    return !grupos[nivel].some(o=>{
      const dx=x-o.x, dz=z+o.z
      return Math.abs(dx*o.c+dz*o.s)<o.w/2+margem && Math.abs(dz*o.c-dx*o.s)<o.d/2+margem
    })
  }
  function dentro(sala,x,z) {
    const [u,v,w,d]=sala.rect
    if(sala.tipo==='escada' && z>v+.95)return false
    return x>u+.29&&z>v+.29&&x<u+w-.29&&z<v+d-.29
  }
  function inicio(nivel,sala,x,z) {
    if(dentro(sala,x,z)&&livre(nivel,x,z))return [x,z]
    const [u,v,w,d]=sala.rect
    let ponto,melhor=Infinity
    for(const margem of [.21,.10,0]){
      for(let i=.34;i<w-.29;i+=.13)for(let j=.34;j<d-.29;j+=.13){
        const custo=(u+i-x)**2+(v+j-z)**2
        if(custo>=melhor || !dentro(sala,u+i,v+j) || !livre(nivel,u+i,v+j,margem))continue
        ponto=[u+i,v+j]
        melhor=custo
      }
      if(ponto)return ponto
    }
    return [x,z]
  }
  // O travelling permanece num único cômodo. Valida o trecho inteiro, inclusive
  // quando há poucos quadros por segundo. Para mudar de ambiente usa-se um corte.
  function trecho(nivel,sala,x,z,azimute) {
    const amplitudes=[0,.38,-.38,1.1,-1.1,Math.PI/2,-Math.PI/2]
    let dx=0,dz=0,valor=0
    const limite=Math.min(1.22,Math.max(...sala.rect.slice(2))*.19)
    for(const angulo of amplitudes){
      const sx=Math.sin(azimute+angulo), sz=Math.cos(azimute+angulo)
      for(let d=.05;d<limite;d+=.05){
        if(!dentro(sala,x+sx*d,z+sz*d)||!livre(nivel,x+sx*d,z+sz*d,.20))break
        const pontos=d/(1+Math.abs(angulo)*.46)
        if(pontos>valor){dx=sx*d;dz=sz*d;valor=pontos}
      }
    }
    return {x,z,dx,dz,azimute,giro:dx*Math.cos(azimute)-dz*Math.sin(azimute)>0?-.27:.27}
  }
  return {livre,inicio,trecho}
}
