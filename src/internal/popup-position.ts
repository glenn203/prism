/**
 * Viewport clamp for a popup placed with CSS anchor positioning.
 * Applied after the anchors resolve, so a tall menu still stays on screen.
 */
const VIEW_MARGIN = 4;

/** Shift a positioned popup just enough to stay inside the viewport. */
export const clampPopupToViewport = (popup: HTMLElement): void => {
  const box = popup.getBoundingClientRect();
  const left = Math.max(
    VIEW_MARGIN,
    Math.min(box.left, innerWidth - box.width - VIEW_MARGIN),
  );
  let top = box.top;
  if (top + box.height > innerHeight - VIEW_MARGIN)
    top = Math.max(VIEW_MARGIN, innerHeight - box.height - VIEW_MARGIN);
  if (top < VIEW_MARGIN) top = VIEW_MARGIN;
  if (left === box.left && top === box.top) return;
  popup.style.right = 'auto';
  popup.style.left = `${left}px`;
  popup.style.top = `${top}px`;
};
