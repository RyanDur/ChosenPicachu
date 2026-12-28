import {expect, type FrameLocator, type Locator} from '@playwright/test';

const inOrder = async (holder: Locator | FrameLocator, order: readonly string[]): Promise<void> =>
  expect(holder.getByRole('row').first()).toMatchAriaSnapshot(
    ['- row:', '  - /children: equal', ...order.map(name => `  - columnheader "${name}"`)].join('\n'));

export const columnHeaders = {inOrder};
