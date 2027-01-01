const caminhos = {
  '360':'M3 10v8q9-5 18 0V6q-9 5-18 0v4M6 12h12m-3-2 3 2-3 2',
  seta:'M5 19 19 5M5 5h14v14',
  galeria:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  lista:'M3 5h18M3 12h18M3 19h18',
  anterior:'m15 5-7 7 7 7', proximo:'m9 5 7 7-7 7',
  planta:'M3 3h18v18H3zm0 8h7m3 0h8m-7-8v8m-5 6v4',
  montar:'m12 2 9 5v10l-9 5-9-5V7zm-9 5 9 5 9-5m-9 5v10',
  tour:'M2 12c5-10 15-10 20 0-5 10-15 10-20 0zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  tela:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  fechar:'M5 5l14 14M5 19 19 5',
  voltar:'M20 12H4m7-7-7 7 7 7',
  mais:'M4 12h16M12 4v16', menos:'M4 12h16',
  play:'M6 3v18l14-9z', pausa:'M8 4v16m8-16v16',
  reiniciar:'M3 4v6h6m-6 0a9 9 0 1 1 1 7',
  concluir:'M4 4v16l12-8zm16 0v16',
  ajustar:'M4 8v-4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4m12-4a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  comparar:'M12 2v20M8 5H3v14h5m8 0h5V5h-5',
  olho:'M2 12c5-10 15-10 20 0-5 10-15 10-20 0zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
export const icone = nome => `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="${caminhos[nome]}"/></svg>`
export const numero = n => n.toLocaleString('pt-BR',{maximumFractionDigits:2})
export const area = n => numero(n)+' m²'
export const foto = (id,alt='') => `<img src="imagens/${id}.webp" alt="${alt}" draggable="false">`
