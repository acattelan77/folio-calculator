const detachedURL = new URL('index.html?detached', location.href).href
const detached = location.href === detachedURL
const detachButton = /** @type {HTMLButtonElement} */ (document.getElementById('detach'))

// Find only Folio's own views. No permission to read other tabs is needed.
async function focusDetached() {
  const view = chrome.extension.getViews().find(other =>
    other !== window && other.location.href === detachedURL)
  if (!view) return false
  try {
    const current = await view.chrome.windows.getCurrent()
    if (current.state === 'minimized') await chrome.windows.update(current.id,{state:'normal'})
    await chrome.windows.update(current.id,{focused:true})
    return true
  } catch {
    return false // The detached window may have closed during the lookup.
  }
}

async function popOut() {
  detachButton.disabled = true
  document.getElementById('window-status').textContent=''
  try {
    if (!await saveSession()) return
    if (!await focusDetached()) {
      await chrome.windows.create({
        url:detachedURL, type:'popup', focused:true,
        width:266, height:document.body.offsetHeight + 40
      })
    }
    window.close()
  } catch (error) {
    document.getElementById('window-status').textContent=uiText.detachFailed
    console.error(error)
  } finally {
    detachButton.disabled = false
  }
}

function fitTape() {
  // Resize only on content changes so moving or resizing the window stays possible.
  let previousHeight = 0
  new ResizeObserver(async () => {
    const height = document.querySelector('section').offsetTop +
      document.querySelector('section').offsetHeight + 10
    if (height === previousHeight) return
    previousHeight = height
    const current = await chrome.windows.getCurrent()
    if (current.type === 'popup' && current.state === 'normal') {
      await chrome.windows.update(current.id,{height:height + current.height - innerHeight})
    }
  }).observe(paper)
}

async function openCalculator() {
  if (preview) {
    new ResizeObserver(()=>parent.postMessage({folioWidth:document.documentElement.offsetWidth,folioHeight:document.documentElement.offsetHeight},"*")).observe(document.body)
  } else if (globalThis.chrome?.windows) {
    if (detached) document.documentElement.classList.add('detached')
    else {
      if (await focusDetached()) return window.close()
      detachButton.onclick = popOut
    }
  }
  await Promise.all([initializeAppearance(detached), start()])
  if (!preview && !detached && globalThis.chrome?.windows) detachButton.hidden = false
  if (preview) for (const key of '1250+375=÷5=×3=−125=') press(key)
  if (detached && globalThis.chrome?.windows) fitTape()
}
openCalculator()
