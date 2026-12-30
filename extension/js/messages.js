/* exported uiText */
const uiText = {
  title: 'Folio',
  detach: 'Open in separate window',
  detachFailed: 'Could not open a separate window. Try again.',
  picker: 'Choose theme',
  themes: 'Themes',
  close: 'Close',
  clear: 'Clear tape',
  clearTitle: 'Clear calculation tape?',
  clearDescription: 'This removes all recalled calculations from this session’s tape.',
  cancel: 'Cancel',
  copy: 'Copy result',
  copied: 'Result copied.',
  copyFailed: 'Could not copy the result. Try again.',
  keypad: 'Keypad',
  tape: 'Calculation history',
  emptyTape: 'Your calculations will print here',
  recall: 'Use this result',
  loading: 'Loading calculator…',
  readFailed: 'Could not load the tape. New calculations will stay in this window only.',
  writeFailed: 'Could not save your calculation. Keep this window open and try another calculation.',
  themeFailed: 'Could not save the selected theme.',
  themeReadFailed: 'Could not load the saved theme. You can choose a theme for this window.',
  themeLockUnavailable: 'Theme locking is unavailable',
  mathError: 'Error',
  // Keep the shipped names and picker order aligned with their asset IDs.
  themeNames: ['Ivory','Midnight','Lagoon','Cherry','Grid','Club','Material','Arcade','Orchid','Terminal','Saffron','Foundry','Orbit','Paradise','Mochi','Bauhaus','Kanagawa','Stardust','Punch','Disco','Mixtape','Gatsby','Noir','Lotus','Rally','Kaiju','Dune','Honey','Prism','Paper'],
  themeAction: (name, locked) => locked ? 'Unlock '+name+' for random themes' : 'Lock '+name+' for future opens',
  themeMode: (name, locked) => locked ? 'Locked to '+name+' · Unlock' : 'Shuffle on open · Lock '+name
}

for (const element of document.querySelectorAll('[data-text],[data-label]')) {
  const {text, label} = /** @type {HTMLElement} */ (element).dataset
  if (text) element.textContent = uiText[text]
  if (label) {
    element.setAttribute('aria-label', uiText[label])
    if (element instanceof HTMLButtonElement) element.title = uiText[label]
  }
}
