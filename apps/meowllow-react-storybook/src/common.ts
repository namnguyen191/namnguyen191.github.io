import { expect } from 'storybook/test';

// A control's height is meant to come from its min-height token, with everything
// fitting under it. When they don't, the control might not line up properly with
// others on a form
const MEOWLLOW_GRID_PX = 4;
export const expectFixedHeight = async (control: HTMLElement): Promise<void> => {
  const { height } = control.getBoundingClientRect();
  await expect(height).toBe(Number.parseFloat(getComputedStyle(control).minHeight));
  // oxlint-disable-next-line no-magic-numbers
  await expect(height % MEOWLLOW_GRID_PX).toBe(0);
};
