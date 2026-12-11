'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function save(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch(e){notice603('Lokales Speichern fehlgeschlagen. Bitte Datensicherung exportieren.');return false}}
