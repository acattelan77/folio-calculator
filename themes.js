const themes=['Ivory','Midnight','Lagoon','Cherry','Grid','Club','Material','Arcade','Orchid','Terminal','Saffron','Foundry','Orbit','Paradise','Mochi','Bauhaus','Kanagawa','Stardust','Punch','Disco','Mixtape','Gatsby','Noir','Lotus','Rally','Kaiju','Dune','Honey','Prism','Paper']
const picker=document.querySelector('select')
const preview=location.protocol==='file:' && new URLSearchParams(location.search).get('preview')
const themeStore=globalThis.chrome?.storage?.local
const stylesheet=document.createElement('link')
stylesheet.rel='stylesheet'
document.head.append(stylesheet)
for(const name of themes) picker.add(new Option(name,name.toLowerCase()))

function applyTheme(id){
  picker.value=['iphone','macos','apple'].includes(id)?'arcade':id
  if(!picker.value) picker.value='ivory'
  document.body.dataset.theme=picker.value
  if(picker.value==='ivory') stylesheet.removeAttribute('href')
  else stylesheet.href='mockups/'+picker.value+'.css'
}
if(preview) applyTheme(preview)
else themeStore?.get('appearance').then(({appearance})=>applyTheme(appearance))
picker.onchange=()=>{
  applyTheme(picker.value)
  if(!preview) themeStore?.set({appearance:picker.value})
  picker.blur()
}
