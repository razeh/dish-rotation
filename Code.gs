const STATE_KEY = 'dishRotation';

function readState() {
  const stored = PropertiesService.getScriptProperties().getProperty(STATE_KEY);
  return stored ? JSON.parse(stored) : { turn: 0, revision: 0, canUndo: false, updatedAt: null };
}

function jsonResponse(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse({ ok: true, state: readState() });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (error) {
    return jsonResponse({ ok: false, state: readState() });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const state = readState();
    if (body.revision !== state.revision ||
        !['complete', 'undo'].includes(body.action) ||
        (body.action === 'undo' && !state.canUndo)) {
      return jsonResponse({ ok: false, state: state });
    }
    if (body.action === 'complete') {
      state.turn++;
      state.canUndo = true;
    } else {
      state.turn--;
      state.canUndo = false;
    }
    state.revision++;
    state.updatedAt = new Date().toISOString();
    PropertiesService.getScriptProperties().setProperty(STATE_KEY, JSON.stringify(state));
    return jsonResponse({ ok: true, state: state });
  } finally {
    lock.releaseLock();
  }
}
