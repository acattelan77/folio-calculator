window.addEventListener('message', ({source,data}) => {
  const frame = Array.from(document.querySelectorAll('iframe')).find(item => item.contentWindow === source)
  if (frame && Number.isInteger(data?.folioHeight) && data.folioHeight <= 600) {
    frame.style.width = data.folioWidth === 230 ? "230px" : "266px"
    frame.style.height = data.folioHeight + 'px'
  }
})
