const $ = selector => document.querySelector(selector)
const paper = $('#paper'), output = $('output'), clearButton = $('#clear')
const storage = globalThis.chrome?.storage?.session
const fresh = () => ({entry:'0', left:null, op:'', waiting:false, done:false, formula:'', history:[]})
let state = fresh()
const operators = {'+':(a,b)=>a+b, '−':(a,b)=>a-b, '×':(a,b)=>a*b, '÷':(a,b)=>a/b}
const format = value => String(value).replace('-', '−').replace(/^−?\d+/, s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,','))
function rounded(n) {
  return Number.isFinite(n) ? String(Number(n.toPrecision(14))) : 'Error'
}
function resetEntry() {
  state = {...fresh(), history:state.history}
}
function draw(refresh=false) {
  const {entry,left,op,formula,history} = state
  output.textContent = format(entry)
  output.parentElement.classList.toggle("long-result",output.textContent.length>7)
  output.style.fontSize = Math.min(32, 365/output.textContent.length)+'px'
  $('#formula').textContent = op ? format(left)+' '+op : formula
  output.parentElement.classList.toggle('wide-formula', document.getElementById('formula').textContent.length > 18)
  $('#formula').style.fontSize = Math.min(11, 330/$('#formula').textContent.length)+'px'
  $('#copy').disabled = entry==='Error'
  clearButton.disabled = !history.length
  if (refresh) {
    paper.replaceChildren()
    for (const [expression,result] of history.toReversed()) {
      const row=document.createElement('button')
      row.title='Use this result'
      const total=document.createElement('b')
      total.textContent='= '+format(result)
      row.append(expression,total)
      row.onclick=()=>{
        state.entry=result
        state.done=!state.op
        state.waiting=false
        state.formula=''
        draw()
      }
      paper.append(row)
    }
    paper.scrollTop=0
  }
  storage?.set({state})
}
function calculate() {
  const {left,op,entry}=state
  state.formula=format(left)+' '+op+' '+format(entry)
  state.entry=rounded(operators[op](Number(left),Number(entry)))
  if(state.entry!=='Error') state.history.push([state.formula,state.entry])
  state.left=null
  state.op=''
  state.done=true
  state.waiting=false
}
function press(key) {
  let refresh=false
  if(key==='AC' || state.entry==='Error') resetEntry()
  if(/[0-9.]/.test(key)){
    if(state.done) resetEntry()
    if(state.waiting) state.entry='0'
    state.waiting=false
    if(key==='.' && state.entry.includes('.')) return
    if(state.entry.replace(/[-.]/g,'').length>=14) return
    if(key!=='.') state.entry=state.entry.replace(/^(-?)0$/, '$1')
    state.entry+=key
  }else if(key in operators){
    if(state.op && !state.waiting) {
      calculate()
      refresh=true
    }
    if(state.entry!=='Error'){
      state.left=state.entry
      state.op=key
      state.waiting=true
      state.done=false
    }
  }else if(key==='=' && state.op && !state.waiting){
    calculate()
    refresh=true
  }else if(key==='⌫' && !state.waiting){
    if(state.done || state.entry.includes('e')) resetEntry()
    else state.entry=state.entry.slice(0,-1).replace(/^-?$/,'0')
  }else if(key==='±'){
    if(state.waiting) state.entry='0'
    state.waiting=false
    state.formula=''
    state.entry=state.entry.startsWith('-')?state.entry.slice(1):'-'+state.entry
  }else if(key==='%' && !state.waiting){
    const base=['+','−'].includes(state.op)?Number(state.left):1
    state.entry=rounded(Number(state.entry)/100*base)
    state.formula=''
    state.done=!state.op
  }
  draw(refresh)
}
async function start(){
  state=(await storage?.get('state'))?.state ?? fresh()
  const keys=new Map()
  for(const key of 'AC ± % ÷ 7 8 9 × 4 5 6 − 1 2 3 + 0 . ='.split(' ')){
    const button=document.createElement('button')
    button.value=button.textContent=key
    button.onclick=event=>{press(key);if(event.detail) button.blur()}
    $('main').append(button)
    keys.set(key,button)
  }
  const aliases={'/':'÷','*':'×','-':'−',Enter:'=',Escape:'AC',Backspace:'⌫',Delete:'AC',',':'.'}
  document.addEventListener('keydown',event=>{
    if(document.querySelector('#chooser').open||event.ctrlKey||event.metaKey||event.altKey) return
    if(event.key==='Enter' && event.target.matches('button:focus-visible')) return
    const key=aliases[event.key]??event.key
    if(!keys.has(key)&&key!=='⌫') return
    event.preventDefault()
    press(key)
    const button=keys.get(key)
    button?.classList.add('pressed')
    setTimeout(()=>button?.classList.remove('pressed'),100)
  })
  clearButton.onclick=()=>{state.history=[];draw(true)}
  $('#copy').onclick=async()=>{
    const button=$('#copy'), icon=button.innerHTML
    if(!button.querySelector('svg')) return
    try {await navigator.clipboard.writeText(state.entry);button.textContent='✓'}
    catch {button.textContent='!'}
    setTimeout(()=>button.innerHTML=icon,1000)
  }
  draw(true)
}
if(preview){
  new ResizeObserver(()=>parent.postMessage({folioWidth:document.documentElement.offsetWidth,folioHeight:document.documentElement.offsetHeight},"*")).observe(document.body)
  start().then(()=>{for(const key of "1250+375=÷5=×3=−125=") press(key)})
}else start()
