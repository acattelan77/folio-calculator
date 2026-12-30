/* exported start */
const $ = selector => document.querySelector(selector)
const paper = $('#paper'), output = $('output'), clearButton = $('#clear')
const storage = globalThis.chrome?.storage?.session
let state = fresh()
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
function press(key) {
  const refresh = applyKey(state, key)
  if (refresh !== undefined) draw(refresh)
}
async function start(){
  state=/** @type {ReturnType<typeof fresh>} */ ((await storage?.get('state'))?.state) ?? fresh()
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
    if(document.querySelector('dialog').open||event.ctrlKey||event.metaKey||event.altKey) return
    if(event.key==='Enter' && event.target instanceof Element && event.target.matches('button:focus-visible')) return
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
