export const items=[
['Cinzeiro Coral',6490,'12 × 5 cm','Corpo canelado com cuba removível de aço.'],
['Capa Onda',2990,'8 × 3 cm','Curvas em relevo para o formato de bolso.'],
['Cinzeiro Prisma',7490,'13 × 5 cm','Base facetada com cuba removível de aço.'],
['Capa Giro',3490,'8 × 3 cm','Ranhuras em espiral para uma pegada firme.']]
export const colors=['Coral','Lilás','Ameixa','Laranja','Grafite']
export const materials=['PLA','PETG'], finishes=['Natural','Fosco'], packs=['Caixa kraft','Caixa para presente']
export const price=x=>items[x.id][1]+x.mat*600+x.finish*400
export const total=(lines,pack)=>lines.reduce((s,x)=>s+price(x)*x.qty,pack*1200)
export const valid=x=>x && Object.keys(x).length===5 && ['id','qty','mat','finish','color'].every((k,i)=>Number.isInteger(x[k])&&x[k]>=(i===1?1:0)&&x[k]<=[3,20,1,1,4][i])