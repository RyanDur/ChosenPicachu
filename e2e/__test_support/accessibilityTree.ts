import type {Page} from '@playwright/test';

const saysExpanded = async (page: Page, button: string): Promise<unknown> => {
  const devtools = await page.context().newCDPSession(page);
  const {root} = await devtools.send('DOM.getDocument');
  const {nodes} = await devtools.send('Accessibility.queryAXTree',
    {nodeId: root.nodeId, accessibleName: button, role: 'button'});
  await devtools.detach();
  return nodes.flatMap(({properties = []}) => properties).find(({name}) => name === 'expanded')?.value.value;
};

export const accessibilityTree = {saysExpanded};
