const children = ["Johnathan", "Matthew", "Andrew"];
const elements = Object.fromEntries(
  ["current", "message", "names", "complete", "undo", "refresh", "status"].map(id => [id, document.getElementById(id)])
);
let state = null;
let busy = false;

function render() {
  if (state) {
    const index = state.turn % children.length;
    elements.current.textContent = children[index];
    elements.message.textContent = state.updatedAt
      ? `Last updated ${new Date(state.updatedAt).toLocaleString()}`
      : "The rotation starts here.";
    elements.names.replaceChildren();
    for (let offset = 0; offset < children.length; offset++) {
      const item = document.createElement("li");
      const position = document.createElement("span");
      position.className = "position";
      position.textContent = offset + 1;
      const name = document.createElement("span");
      name.textContent = children[(index + offset) % children.length];
      item.append(position, name);
      if (offset === 0) {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = "Next";
        item.append(tag);
      }
      elements.names.append(item);
    }
  }
  elements.complete.disabled = busy || !state;
  elements.undo.disabled = busy || !state?.canUndo;
  elements.refresh.disabled = busy || !DISH_API_URL;
}

async function request(action) {
  if (busy || !DISH_API_URL) return;
  busy = true;
  render();
  elements.status.textContent = action ? "Saving…" : "Checking shared rotation…";
  try {
    const options = action ? {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, revision: state.revision })
    } : { cache: "no-store" };
    const url = action ? DISH_API_URL : `${DISH_API_URL}?t=${Date.now()}`;
    const response = await fetch(url, options);
    if (!response.ok) throw new Error("Request failed");
    const result = await response.json();
    if (!result.state || !Number.isSafeInteger(result.state.turn) || result.state.turn < 0 || !Number.isSafeInteger(result.state.revision)) {
      throw new Error("Invalid response");
    }
    state = result.state;
    elements.status.textContent = result.ok ? (action ? "Saved for everyone." : "Shared rotation is up to date.")
      : "The rotation changed. Review the current turn and try again if needed.";
  } catch (error) {
    elements.status.textContent = action
      ? "Could not confirm the update. Refresh before trying again."
      : "Could not load the shared rotation. Check your connection and refresh.";
    if (action) state = null;
    if (!state) {
      elements.current.textContent = "Unavailable";
      elements.message.textContent = "Refresh to reconnect.";
      elements.names.replaceChildren();
    }
  } finally {
    busy = false;
    render();
  }
}

elements.complete.addEventListener("click", () => request("complete"));
elements.undo.addEventListener("click", () => request("undo"));
elements.refresh.addEventListener("click", () => request());
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) request();
});
setInterval(() => { if (!document.hidden) request(); }, 120000);

if (DISH_API_URL) {
  render();
  request();
} else {
  elements.current.textContent = "Setup needed";
  elements.message.textContent = "Connect the shared storage to start the rotation.";
  elements.status.textContent = "See README.md for setup instructions.";
  render();
}
