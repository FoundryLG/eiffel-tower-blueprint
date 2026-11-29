const SEEN_KEY = "eiffel-intro-seen";

/** Storage can be blocked; the intro then simply shows again. */
function introSeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberIntro(): void {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Nothing to do.
  }
}

/** Shows the welcome dialog once per session, unless a section link was opened. */
export function mountIntro(dialog: HTMLDialogElement, deepLinked: boolean): void {
  dialog.addEventListener("close", rememberIntro);
  if (!deepLinked && !introSeen()) dialog.showModal();
}

export function mountAbout(dialog: HTMLDialogElement, opener: HTMLElement): void {
  opener.addEventListener("click", () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  // A click on the backdrop lands on the dialog element itself.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
