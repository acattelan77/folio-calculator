# Architecture

The Manifest V3 action opens index.html. Classic scripts share the page's
global scope in load order. The theme script sets up the picker. The DOM-free engine updates a supplied state for each key. The calculator
binds controls and the window coordinator starts both. No service worker,
server or runtime package installation is required.

The calculator keeps entry, left operand, pending operation, input flags,
formula and chronological history in session storage under state. Rendering
reverses the tape for newest-first recall. The local appearance and
themeLocked keys survive browser sessions. Detaching reuses the current
appearance and state. A subsequent popup focuses the extension's existing
detached view. A resize observer fits the window to the paper.

The local gallery opens file previews with fictional input. Production
theme CSS and SVGs live in extension/themes. The gallery and README images
live in docs/gallery.
The build selects runtime assets and includes the MIT license. Previews
are the picker thumbnails.
