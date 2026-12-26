const UNDER_HEADER = 80; // the scroll-padding-top of the site

/** Scrolls only when a part of the machine is out of view. */
export function bringIntoView(machine: HTMLElement) {
  const { top, bottom } = machine.getBoundingClientRect();
  if (top < UNDER_HEADER || bottom > window.innerHeight) machine.scrollIntoView();
}
