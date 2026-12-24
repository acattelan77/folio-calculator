/* exported initializeAppearance */
const themes=['Ivory','Midnight','Lagoon','Cherry','Grid','Club','Material','Arcade','Orchid','Terminal','Saffron','Foundry','Orbit','Paradise','Mochi','Bauhaus','Kanagawa','Stardust','Punch','Disco','Mixtape','Gatsby','Noir','Lotus','Rally','Kaiju','Dune','Honey','Prism','Paper']
const preview=location.protocol==='file:' && new URLSearchParams(location.search).get('preview')
const themeStore=globalThis.chrome?.storage?.local
const stylesheet=document.createElement('link')
stylesheet.rel='stylesheet'
document.head.append(stylesheet)

const dialog=document.querySelector('dialog')
const lockButton=document.getElementById('lock')
const modeButton=document.getElementById('mode')
const tiles=document.getElementById('tiles')
const ids=themes.map(name=>name.toLowerCase())
let locked=false

function updateControls(){
  const id=document.body.dataset.theme
  const name=themes[ids.indexOf(id)]
  const action=locked?'Unlock '+name+' for random themes':'Lock '+name+' for future opens'
  lockButton.title=action
  lockButton.setAttribute('aria-label',action)
  lockButton.setAttribute('aria-pressed',String(locked))
  modeButton.textContent=locked?'Locked to '+name+' · Unlock':'Shuffle on open · Lock '+name
  for(const tile of tiles.querySelectorAll('button')) tile.setAttribute('aria-pressed',String(tile.value===id))
  if(!preview) themeStore?.set({appearance:id,themeLocked:locked})
}

function applyTheme(id){
  document.body.dataset.theme=id
  if(id==='ivory') stylesheet.removeAttribute('href')
  else stylesheet.href='mockups/'+id+'.css'
  updateControls()
}

function toggleLock(){
  locked=!locked
  updateControls()
}
lockButton.onclick=modeButton.onclick=toggleLock
document.getElementById('close').onclick=()=>dialog.close()
document.getElementById('palette').onclick=()=>{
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
  const settings=await themeStore?.get(['appearance','themeLocked'])
  const appearance=typeof settings?.appearance==='string' ? settings.appearance : ''
  const themeLocked=settings?.themeLocked
  locked=themeLocked===true && ids.includes(appearance)
  const choices=ids.filter(id=>id!==appearance)
  applyTheme((locked || detached && ids.includes(appearance))?appearance:choices[Math.floor(Math.random()*choices.length)])
}
