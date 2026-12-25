// Native modal focus trapping and Escape handling with app-themed surfaces.
function dialog(message: string, cancelable: boolean) {
  return new Promise<boolean>((resolve) => {
    const modal = document.createElement("dialog");
    modal.setAttribute("aria-label", message);
    const text = document.createElement("p");
    text.textContent = message;
    const actions = document.createElement("div");
    actions.className = "flex gap-2";
    function action(label: string, accept: boolean) {
      const button = document.createElement("button");
      button.textContent = label;
      button.className = accept ? "primary flex-1" : "flex-1";
      button.onclick = () => modal.close(accept ? "ok" : "cancel");
      actions.append(button);
    }
    if (cancelable) action("Cancel", false);
    action(cancelable ? "Confirm" : "OK", true);
    modal.append(text, actions);
    modal.onclose = () => {
      modal.remove();
      resolve(modal.returnValue === "ok");
    };
    document.body.append(modal);
    modal.showModal();
  });
}
export const ask = (message: string) => dialog(message, true);
export const inform = (message: string) => void dialog(message, false);
