/**
 * Tag and Tag Group announcements, in one place so they can be localized.
 * One visually hidden polite live region says each of these once.
 */
export const tagMessages = {
  removed: (text: string, remaining: number): string => {
    const left =
      remaining === 0
        ? 'No tags left.'
        : remaining === 1
          ? '1 tag left.'
          : `${String(remaining)} tags left.`;
    return `Removed tag: ${text}. ${left}`;
  },
};
