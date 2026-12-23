// Os catálogos associam a redação original às versões em inglês e espanhol.
// A chave deve ser a frase completa. Valores de formulários nunca são traduzidos.
(() => {
  const site = document.documentElement.dataset.site
  const barbearia = site === 'barao'
  const langs = ['pt','en','es']
  const codes = ['POR','ENG','ESP']
  const labels = ['Idioma','Language','Idioma']
  let index = 0
  try {
    index = Math.max(0, langs.indexOf(localStorage.formaLang || langs[Number(localStorage.baraoLang)]))
  } catch {}
  const catalog = window.formaCatalog || {}
  const originals = new WeakMap()
  const skip = 'script,style,textarea,code,pre,template,forma-language,[contenteditable],[translate=no]'
  const attrs = ['aria-label','placeholder','title','alt','aria-description','aria-valuetext']
  const delimiters = /(\s+·\s+|\s+\/\s+|\s+—\s+|\s+•\s+)/
  const lookup = s => Object.hasOwn(catalog,s) ? catalog[s][index-1] : null
  function phrase(s) {
    if(!index || !s) return s
    if (site==='plano' && s==='Superior') return index===1?'Upper floor':'Planta alta'
    if (site==='plano' && s==='Encomendas') return index===1?'Parcels':'Paquetes'
    if (site==='grao' && s==='Perfil') return index===1?'Profile':'Perfil'
    if (site==='brasa' && s==='de') return index===1?'of':'de'
    const numbered = s.match(/^(Suíte|Banho|Varanda da suíte) (\d+)$/)
    if(numbered)return lookup(numbered[1])+' '+numbered[2]
    const exact = lookup(s)
    if(exact) return exact
    const trimmed = s.match(/^([↑↓↗←→↘＋−×\s\d#/.]*)(.+?)([\s↑↓↗←→↘＋−×:]*)$/u)
    if(trimmed && lookup(trimmed[2])) return trimmed[1]+lookup(trimmed[2])+trimmed[3]
    if(delimiters.test(s)) return s.split(delimiters).map((v,i)=>i%2?v:phrase(v)).join('')
    for(const prefix of ['Favoritar ','Explorar ','Ver detalhes de ','Remover ','Adicionar ','Fotos de ','Ver ','Abrir ','Até ','A partir de ','Quantidade de ','Escolher ','Selecionar ','Editar ','Cor: ','Tamanho: ','Passo ','Etapa ','Pavimento ','Andar ','Total: ']) {
      const word=lookup(prefix.trim().replace(/:$/,''))
      if(word && s.startsWith(prefix))return word+(prefix.endsWith(': ')?': ':' ')+s.slice(prefix.length)
    }
    return s.replace(/\b(em estúdio|marchas|pavimentos|unidades|dias úteis|itens|disponíveis|aspirado|biturbo híbrido|híbrido|biturbo)\b/gu, m=>lookup(m)||m)
  }
  function localize(node,attr='') {
    const current=attr?node.getAttribute(attr):node.nodeValue
    if(!current || !current.trim())return
    let record=originals.get(node)
    if(!record && !index)return
    const prev=record?.[attr]
    const original=prev && prev.rendered===current ? prev.original : current
    const key=original.trim().replace(/\s+/gu,' ')
    const result=phrase(key)
    const rendered=result===key ? original : original.replace(original.trim(),()=>result)
    if(rendered===current)return
    if(!record)originals.set(node,record={})
    record[attr]={original,rendered}
    if(attr)node.setAttribute(attr,rendered)
    else {
      const p=node.parentElement
      if(p?.tagName==='OPTION'&&!p.hasAttribute('value'))p.value=p.value
      node.nodeValue=rendered
    }
  }
  function visit(root) {
    if(!root.isConnected || root.parentElement?.closest(skip))return
    if(root.nodeType===3){localize(root);return}
    if(root.nodeType!==1||root.matches(skip))return
    for(const name of attrs)if(root.hasAttribute(name))localize(root,name)
    for(const child of root.childNodes)visit(child)
  }
  const names = ['Português','English','Español']
  const locales = ['pt-BR','en','es']
  const globe = '<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20M4 6.2Q12 10 20 6.2M4 17.8Q12 14 20 17.8"/></svg>'
  const template = document.createElement('template')
  template.innerHTML = `
    <style>
      :host{display:inline-flex;align-self:center;flex:none;width:44px;height:44px}
      *{box-sizing:border-box}
      button{appearance:none;border:0;padding:0;cursor:pointer;color:inherit;background:none;font:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
      button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
      .trigger{width:44px;height:44px;display:grid;place-content:center;justify-items:center;gap:2px;border-radius:50%;color:white;
        background:linear-gradient(145deg,#ffffff18,transparent 75%),color-mix(in srgb,var(--surface) 76%,transparent);
        border:1px solid #ffffff52;box-shadow:inset 0 1px #ffffff0e;backdrop-filter:blur(12px)}
      :host{position:relative}
      select{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:pointer}
      :host(:focus-within) select:focus-visible + .trigger{outline:2px solid var(--accent)}
      [data-pointer] .row:focus-visible{outline:none}
      b{font:700 10px/1 Arial,sans-serif;letter-spacing:.08em}
      .trigger[aria-expanded=true]{background:var(--accent);color:var(--surface);border-color:transparent}
      [popover]{position:fixed;inset:auto;margin:0;padding:8px;width:min(244px,100vw - 24px);overflow:auto;overscroll-behavior:contain;
        color:#fff;background:linear-gradient(145deg,#ffffff0f,transparent),var(--surface);border:1px solid #ffffff29;border-radius:18px;
        box-shadow:0 14px 42px #0006,0 2px 8px #0003;font:500 15px/1.3 system-ui,sans-serif;letter-spacing:normal;text-transform:none;text-align:left}
      .title{display:flex;align-items:center;gap:9px;padding:8px 10px 12px;color:#ffffffbf;font-size:11px;font-weight:650;text-transform:uppercase;letter-spacing:.13em}
      .title:after{content:"";height:1px;flex:1;background:#ffffff26}
      .row{display:grid;width:100%;min-height:50px;grid-template-columns:40px 1fr 18px;gap:10px;align-items:center;text-align:left;border-radius:11px;padding:0 12px 0 9px}
      .row b{padding:6px 0;text-align:center;border:1px solid #ffffff38;border-radius:6px;color:#ffffffc9}
      .row svg{visibility:hidden}
      [aria-checked=true]{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);font-weight:650}
      [aria-checked=true] b{background:var(--accent);color:var(--surface);border-color:transparent}
      [aria-checked=true] svg{visibility:visible}
      @media(hover:hover){
        .trigger:hover{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 13%,transparent)}
        .trigger:hover svg{transform:rotate(-22deg)}
        .row[aria-checked=false]:hover{background:#ffffff10}
      }
      @media(prefers-reduced-motion:no-preference){
        button,svg{transition:transform .2s ease,background-color .18s,color .18s,border-color .18s,box-shadow .18s}
        button:active{transform:scale(.96)}
        [popover]:popover-open{animation:appear .2s cubic-bezier(.2,.75,.3,1)}
        @keyframes appear{from{opacity:0;transform:scale(.96) translateY(var(--shift))}}
      }
    </style>
    <button class="trigger" type="button" aria-haspopup="menu" aria-controls="choices" aria-expanded="false">${globe}<b></b></button>
    <div id="choices" popover="auto" role="menu" aria-labelledby="heading">
      <div class="title" id="heading">${globe}<span></span></div>
      ${names.map((name,i)=>`<button class="row" type="button" tabindex="-1" role="menuitemradio" lang="${locales[i]}">
        <b aria-hidden="true">${codes[i]}</b>${name}
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 10 4 4 8-9"/></svg>
      </button>`).join('')}
    </div>`

  class LanguagePicker extends HTMLElement {
    connectedCallback(){
      if(this.shadowRoot)return
      const root=this.attachShadow({mode:'open'})
      root.append(template.content.cloneNode(true))
      const trigger=root.querySelector('.trigger')
      const panel=root.querySelector('#choices')
      const rows=[...root.querySelectorAll('.row')]
      if(!panel.showPopover){
        panel.hidden=true
        trigger.tabIndex=-1
        trigger.setAttribute('aria-hidden','true')
        const select=document.createElement('select')
        names.forEach((name,i)=>select.add(new Option(name,langs[i])))
        select.onchange=()=>change(select.value)
        trigger.before(select)
        sync(this)
        return
      }
      const focus=i=>rows[i].focus()
      const close=()=>{
        panel.hidePopover()
        trigger.focus({preventScroll:true})
      }
      const open=(i=index)=>{
        const rect=trigger.getBoundingClientRect()
        const above=rect.top>innerHeight-rect.bottom
        const width=Math.min(244,innerWidth-24)
        const left=Math.max(12,Math.min(rect.right-width,innerWidth-width-12))
        panel.style.left=left+'px'
        panel.style.top=above?'auto':rect.bottom+10+'px'
        panel.style.bottom=above?innerHeight-rect.top+10+'px':'auto'
        panel.style.maxHeight=Math.max(60,(above?rect.top:innerHeight-rect.bottom)-22)+'px'
        panel.style.transformOrigin=(rect.left+rect.width/2-left)+'px '+(above?'bottom':'top')
        panel.style.setProperty('--shift',above?'6px':'-6px')
        panel.showPopover()
        focus(i)
      }
      trigger.popoverTargetElement=panel
      trigger.onclick=e=>{
        e.preventDefault()
        panel.toggleAttribute('data-pointer',e.detail>0)
        if(panel.matches(':popover-open'))close()
        else open()
      }
      trigger.onkeydown=e=>{
        if(!['ArrowDown','ArrowUp'].includes(e.key))return
        e.preventDefault()
        panel.removeAttribute('data-pointer')
        open(e.key==='ArrowDown'?0:rows.length-1)
      }
      panel.onbeforetoggle=e=>{
        const visible=e.newState==='open'
        trigger.setAttribute('aria-expanded',String(visible))
        this.listeners?.abort()
        if(visible){
          this.listeners=new AbortController()
          const options={signal:this.listeners.signal,passive:true}
          window.addEventListener('resize',()=>panel.hidePopover(),options)
          window.addEventListener('scroll',()=>panel.hidePopover(),options)
        }
      }
      panel.onkeydown=e=>{
        panel.removeAttribute('data-pointer')
        const i=rows.indexOf(root.activeElement)
        const next={ArrowDown:(i+1)%3,ArrowUp:(i+2)%3,Home:0,End:2}
        if(e.key==='Tab'){close();return}
        if(e.key==='Escape')close()
        else if(Object.hasOwn(next,e.key))focus(next[e.key])
        else return
        e.preventDefault()
        e.stopPropagation()
      }
      rows.forEach((row,i)=>row.onclick=()=>{
        close()
        if(i!==index)change(langs[i])
      })
      sync(this)
    }
    disconnectedCallback(){this.listeners?.abort()}
  }
  customElements.define('forma-language',LanguagePicker)
  function mount() {
    const header=document.querySelector('header.cabecalho')||document.querySelector('header')
    if(!header || header.querySelector('forma-language'))return
    const tools=header.querySelector('.tools,.shop-actions')||header
    tools.append(document.createElement('forma-language'))
  }
  function sync(el){
    const root=el.shadowRoot
    const select=root.querySelector('select')
    if(select){
      select.value=langs[index]
      select.setAttribute('aria-label',labels[index])
    }
    root.querySelector('.trigger').setAttribute('aria-label',labels[index]+', '+names[index])
    root.querySelector('.trigger b').textContent=codes[index]
    root.querySelector('.title span').textContent=labels[index]
    root.querySelectorAll('.row').forEach((row,i)=>row.setAttribute('aria-checked',String(i===index)))
  }
  function change(lang) {
    index=langs.indexOf(lang)
    if(index<0)index=0
    try{localStorage.formaLang=langs[index];localStorage.baraoLang=String(index)}catch{}
    if(barbearia){location.reload();return}
    render()
  }
  function render(){
    document.documentElement.lang=['pt-BR','en','es'][index]
    mount()
    document.querySelectorAll('forma-language').forEach(sync)
    document.dispatchEvent(new Event('forma:language'))
    if(!barbearia){visit(document.body);visit(document.querySelector('title'))}
  }
  window.formaText=phrase
  window.formaLanguage=change
  render()
  if(!barbearia)new MutationObserver(records=>{
    if(site==='plano')mount()
    if(!index)return
    for(const rec of records){
      if(rec.type==='childList')rec.addedNodes.forEach(visit)
      else if(rec.type==='characterData')visit(rec.target)
      else if(!rec.target.closest(skip))localize(rec.target,rec.attributeName)
    }
  }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs})
})()
