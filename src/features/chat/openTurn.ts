const MAX_LOADS = 40;
const MAX_IDLE = 20;
const WAIT_MS = 150;
const NOTICE_MS = 4000;
const NOT_FOUND = "Couldn't find that message in the chat.";

function showNotice(text: string) {
  const notice = document.createElement("div");
  notice.setAttribute("role", "status");
  notice.textContent = text;
  notice.className =
    "fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-md border border-border bg-background px-4 py-2 text-sm shadow-md";
  document.body.appendChild(notice);
  setTimeout(() => notice.remove(), NOTICE_MS);
}

export function openTurn(turnId: string) {
  let loads = 0;
  let idle = 0;
  const look = () => {
    const turn = document.querySelector(`article[data-turn-id="${CSS.escape(turnId)}"]`);
    if (turn) {
      turn.scrollIntoView({ block: "center" });
      return;
    }
    const older = [...document.querySelectorAll("button")].find(
      (button) => button.textContent === "Load older messages",
    );
    if (older && !older.disabled) {
      loads += 1;
      if (loads > MAX_LOADS) {
        showNotice(NOT_FOUND);
        return;
      }
      older.click();
    } else if (!older) {
      idle += 1;
      if (idle > MAX_IDLE) {
        showNotice(NOT_FOUND);
        return;
      }
    }
    setTimeout(look, WAIT_MS);
  };
  setTimeout(look, WAIT_MS);
}
