// Full screen may already belong to the visitor (F or the Settings button).
// Never close that session, including one started after a manual exit.
let ownScreen=false, locked=false, wanted=false, pending=null;
function screenChanged() {
  if(document.fullscreenElement!==document.documentElement) {
    ownScreen=false;
    document.removeEventListener('fullscreenchange',screenChanged);
  }
}

async function release() {
  let ok=true;
  if(locked) {
    locked=false;
    try { screen.orientation.unlock(); } catch { ok=false; }
  }
  if(ownScreen) {
    ownScreen=false;
    document.removeEventListener('fullscreenchange',screenChanged);
    if(document.fullscreenElement===document.documentElement) {
      try { await document.exitFullscreen(); } catch { ok=false; }
    }
  }
  return ok;
}

async function acquire() {
  const orientation=globalThis.screen?.orientation;
  if(!orientation?.lock || !orientation.unlock) return false;
  const root=document.documentElement;
  if(!document.fullscreenElement && document.fullscreenEnabled && root.requestFullscreen) {
    try {
      await root.requestFullscreen();
      ownScreen=document.fullscreenElement===root;
      if(ownScreen) document.addEventListener('fullscreenchange',screenChanged);
    } catch { /* Installed web apps can sometimes lock without full screen. */ }
  }
  if(wanted) {
    try {
      await orientation.lock('landscape');
      locked=true;
      if(wanted) return true;
    } catch { /* Manual rotation remains available. */ }
  }
  await release();
  return false;
}

// Call directly from the gesture. A switch-off can arrive during either await.
export async function setLandscape(enabled) {
  wanted=enabled;
  if(!enabled) return release();
  if(locked) return true;
  if(!pending) pending=acquire().finally(()=>{pending=null;});
  return pending;
}
