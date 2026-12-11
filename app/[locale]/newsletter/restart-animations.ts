// Starts every CSS animation on the page again, finished ones too. The elements stay, so
// anything typed in the form does as well.
export function restartAnimations(container: HTMLElement | null) {
  const page = container?.querySelector("main");

  if (!page) {
    return;
  }

  page.style.display = "none";
  // Reading a size makes the browser apply the change before it is undone.
  void page.offsetHeight;
  page.style.display = "";
}
