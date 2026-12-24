/* exported fresh, format, applyKey */
const fresh = () => ({entry:'0', left:null, op:'', waiting:false, done:false, formula:'', history:[]})
const operators = {'+':(a,b)=>a+b, '−':(a,b)=>a-b, '×':(a,b)=>a*b, '÷':(a,b)=>a/b}
const format = value => String(value).replace('-', '−').replace(/^−?\d+/, s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,','))
function rounded(n) {
  return Number.isFinite(n) ? String(Number(n.toPrecision(14))) : 'Error'
}
function resetEntry(state) {
  Object.assign(state, fresh(), {history:state.history})
}
function calculate(state) {
  const {left,op,entry}=state
  state.formula=format(left)+' '+op+' '+format(entry)
  state.entry=rounded(operators[op](Number(left),Number(entry)))
  if(state.entry!=='Error') state.history.push([state.formula,state.entry])
  state.left=null
  state.op=''
  state.done=true
  state.waiting=false
}
// Return whether the tape needs rebuilding. Ignored keys return undefined.
/** @param {ReturnType<typeof fresh>} state @param {string} key */
function applyKey(state, key) {
  let refresh=false
  if(key==='AC' || state.entry==='Error') resetEntry(state)
  if(/[0-9.]/.test(key)){
    if(state.done) resetEntry(state)
    if(state.waiting) state.entry='0'
    state.waiting=false
    if(key==='.' && state.entry.includes('.')) return
    if(state.entry.replace(/[-.]/g,'').length>=14) return
    if(key!=='.') state.entry=state.entry.replace(/^(-?)0$/, '$1')
    state.entry+=key
  }else if(key in operators){
    if(state.op && !state.waiting) {
      calculate(state)
      refresh=true
    }
    if(state.entry!=='Error'){
      state.left=state.entry
      state.op=key
      state.waiting=true
      state.done=false
    }
  }else if(key==='=' && state.op && !state.waiting){
    calculate(state)
    refresh=true
  }else if(key==='⌫' && !state.waiting){
    if(state.done || state.entry.includes('e')) resetEntry(state)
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
  return refresh
}
