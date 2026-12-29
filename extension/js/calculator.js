/* exported start, saveSession, paper */
const paper = document.getElementById('paper'), output = document.querySelector('output')
const copyButton = /** @type {HTMLButtonElement} */ (document.getElementById('copy'))
const clearButton = /** @type {HTMLButtonElement} */ (document.querySelector('#clear'))
const clearDialog = /** @type {HTMLDialogElement} */ (document.querySelector('#clear-dialog'))
const emptyTape = document.querySelector('#empty-tape')
const sessionStatus = document.querySelector('#session-status')
const storage = globalThis.chrome?.storage?.session
let state = fresh()
let sessionLoaded = true
let pendingSave = Promise.resolve(true)

async function saveSession() {
  let latest
  let saved
  do {
    latest=pendingSave
    saved=await latest
  } while (latest!==pendingSave)
  return saved
}

function draw(refresh=false) {
  const {entry,left,op,formula,history} = state
  output.textContent = entry === 'Error' ? uiText.mathError : format(entry)
  output.style.setProperty('--result-length', String(output.textContent.length))
  const formulaNode = document.getElementById('formula')
  formulaNode.textContent = op ? format(left)+' '+op : formula
  formulaNode.style.setProperty('--formula-length', String(Math.max(1, formulaNode.textContent.length)))
  copyButton.disabled = entry==='Error'
  clearButton.disabled = !history.length
  if (refresh) {
    paper.replaceChildren()
    if (!history.length) paper.append(emptyTape)
    for (const [expression,result] of history.toReversed()) {
      const row=document.createElement('button')
      row.title=uiText.recall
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
  if (storage && sessionLoaded) {
    // Chrome snapshots the value when set is called. Only report the latest write.
    const save = storage.set({state}).then(() => true, () => false)
    pendingSave = save
    void save.then(saved => {
      if (pendingSave === save) sessionStatus.textContent = saved ? '' : uiText.writeFailed
    })
  }
}
function press(key) {
  const refresh = applyKey(state, key)
  if (refresh !== undefined) draw(refresh)
}
async function start(){
  try {
    state=/** @type {ReturnType<typeof fresh>} */ ((await storage?.get('state'))?.state) ?? fresh()
    sessionStatus.textContent=''
  } catch {
    // Preserve the saved value if we could not read it.
    sessionLoaded=false
    pendingSave=Promise.resolve(false)
    sessionStatus.textContent=uiText.readFailed
  }
  const main=document.querySelector('main')
  const keys=new Map()
  for(const key of 'AC ± % ÷ 7 8 9 × 4 5 6 − 1 2 3 + 0 . ='.split(' ')){
    const button=document.createElement('button')
    button.value=button.textContent=key
    button.onclick=event=>{press(key);if(event.detail) button.blur()}
    main.append(button)
    keys.set(key,button)
  }
  main.removeAttribute('aria-busy')
  const aliases={'/':'÷','*':'×','-':'−',Enter:'=',Escape:'AC',Backspace:'⌫',Delete:'AC',',':'.'}
  document.addEventListener('keydown',event=>{
    if(document.querySelector('dialog[open]')||event.ctrlKey||event.metaKey||event.altKey) return
    if(event.key==='Enter' && event.target instanceof Element && event.target.matches('button:focus-visible')) return
    const key=aliases[event.key]??event.key
    if(!keys.has(key)&&key!=='⌫') return
    event.preventDefault()
    press(key)
    const button=keys.get(key)
    button?.classList.add('pressed')
    setTimeout(()=>button?.classList.remove('pressed'),100)
  })
  clearButton.onclick=()=>{
    clearDialog.returnValue='cancel'
    clearDialog.showModal()
  }
  clearDialog.onclose=()=>{
    if (clearDialog.returnValue!=='clear') return
    state.history=[]
    draw(true)
    paper.focus()
  }
  copyButton.onclick=async()=>{
    const icon=copyButton.innerHTML
    if(!copyButton.querySelector('svg')) return
    const status=document.getElementById('copy-status')
    status.textContent=''
    try {
      await navigator.clipboard.writeText(state.entry)
      copyButton.textContent='✓'
      status.textContent=uiText.copied
    } catch {
      copyButton.textContent='!'
      status.textContent=uiText.copyFailed
    }
    setTimeout(()=>copyButton.innerHTML=icon,1000)
  }
  draw(true)
}
