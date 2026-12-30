/* exported initializeAppearance */
const themes=uiText.themeNames
const preview=location.protocol==='file:' && new URLSearchParams(location.search).get('preview')
const themeStore=globalThis.chrome?.storage?.local
const stylesheet=document.createElement('link')
stylesheet.rel='stylesheet'
document.head.append(stylesheet)

const dialog=/** @type {HTMLDialogElement} */ (document.querySelector('#chooser'))
const lockButton=/** @type {HTMLButtonElement} */ (document.getElementById('lock'))
const pickerButton=/** @type {HTMLButtonElement} */ (document.getElementById('palette'))
const modeButton=/** @type {HTMLButtonElement} */ (document.getElementById('mode'))
const tiles=document.getElementById('tiles')
const ids=themes.map(name=>name.toLowerCase())
let locked=false
let themeLoaded=true
let lastThemeSave
const themeStatus=document.getElementById('theme-status')

function updateControls(){
  const id=document.body.dataset.theme
  const name=themes[ids.indexOf(id)]
  const action=themeLoaded ? uiText.themeAction(name,locked) : uiText.themeLockUnavailable
  lockButton.title=action
  lockButton.setAttribute('aria-label',action)
  lockButton.setAttribute('aria-pressed',String(locked))
  modeButton.textContent=themeLoaded ? uiText.themeMode(name,locked) : uiText.themeLockUnavailable
  for(const tile of tiles.querySelectorAll('button')) tile.setAttribute('aria-pressed',String(tile.value===id))
  if(!preview && themeStore && themeLoaded) {
    const save=themeStore.set({appearance:id,themeLocked:locked}).then(() => true, () => false)
    lastThemeSave=save
    void save.then(saved => {
      if(lastThemeSave===save) themeStatus.textContent=saved ? '' : uiText.themeFailed
    })
  }
}

function applyTheme(id){
  document.body.dataset.theme=id
  if(id==='ivory') stylesheet.removeAttribute('href')
  else stylesheet.href='themes/'+id+'.css'
  updateControls()
  pickerButton.disabled=false
  lockButton.disabled=modeButton.disabled=!themeLoaded
}

function toggleLock(){
  locked=!locked
  updateControls()
}
lockButton.onclick=modeButton.onclick=toggleLock
document.getElementById('close').onclick=()=>dialog.close()
pickerButton.onclick=()=>{
  if(!tiles.childElementCount){
    themes.forEach((name,index)=>{
      const tile=document.createElement('button')
      tile.value=ids[index]
      const img=document.createElement('img')
      img.src='previews/'+tile.value+'.png'
      img.alt=''
      tile.append(img,name)
      tile.onclick=()=>{
        applyTheme(tile.value)
        dialog.close()
      }
      tiles.append(tile)
    })
    updateControls()
  }
  dialog.showModal()
  const active=/** @type {HTMLButtonElement} */ (tiles.querySelector('[aria-pressed=true]'))
  active.focus({preventScroll:true})
  active.scrollIntoView({block:'center'})
}

async function initializeAppearance(detached){
  if(preview && ids.includes(preview)) return applyTheme(preview)
  const settings=await themeStore?.get(['appearance','themeLocked']).catch(() => {
    themeLoaded=false
    themeStatus.textContent=uiText.themeReadFailed
    return undefined
  })
  const appearance=typeof settings?.appearance==='string' ? settings.appearance : ''
  const themeLocked=settings?.themeLocked
  locked=themeLocked===true && ids.includes(appearance)
  const choices=ids.filter(id=>id!==appearance)
  applyTheme((locked || detached && ids.includes(appearance))?appearance:choices[Math.floor(Math.random()*choices.length)])
}
