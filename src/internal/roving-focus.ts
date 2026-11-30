/**
 * Horizontal roving-focus step, shared by Tag Group and (later) Tag Input.
 * Arrow keys flip in right-to-left text. There is no wrap at the ends.
 * Returns the next index, or null when the key is not a roving key.
 */
export const rovingStep = (
  index: number,
  key: string,
  length: number,
  rtl: boolean,
): number | null => {
  if (length === 0) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  const forward =
    key === 'ArrowRight' || key === 'ArrowLeft'
      ? (key === 'ArrowRight') !== rtl
      : false;
  if (key === 'ArrowRight' || key === 'ArrowLeft')
    return forward ? Math.min(index + 1, length - 1) : Math.max(index - 1, 0);
  return null;
};
