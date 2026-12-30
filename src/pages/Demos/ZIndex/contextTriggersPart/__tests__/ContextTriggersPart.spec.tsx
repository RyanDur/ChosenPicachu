import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {explanation} from '@pages/Demos/tutorial/__test_support';
import {contextTriggersExhibit} from '@pages/Demos/ZIndex/contextTriggersPart/__test_support/contextTriggersExhibit';
import {zIndexTab} from '@pages/Demos/ZIndex/__test_support';

const contextTriggersPath = 'z-index/what-else-forms-a-stacking-context';
const title = 'What else forms a stacking context';

describe('what else forms a stacking context, on its own page', () => {
  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 4 of 8');
  });

  test('should link why Third is on top, which it builds on, to its page with the wear carried', async () => {
    render(<TestApp at={demosAt(contextTriggersPath, '?demos-wears=opacity')}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(explanation.opener(part), 'Why Third is on top')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-wears=opacity'));
  });

  test('should link why 9999 still loses, which it builds on, to its page with the wear carried', async () => {
    render(<TestApp at={demosAt(contextTriggersPath, '?demos-wears=opacity')}/>);

    const part = await explanation.part(title);
    const opener = explanation.opener(part);

    expect(explanation.linkNamed(opener, 'Why 9999 still loses')).toHaveAttribute('href', demosAt('z-index/why-9999-still-loses', '?demos-wears=opacity'));
  });

  test('should link why 9999 still loses, where card B was positioned too, to its page with the wear carried', async () => {
    render(<TestApp at={demosAt(contextTriggersPath, '?demos-wears=opacity')}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(explanation.saying(part, /Card B in/), 'Why 9999 still loses')).toHaveAttribute('href', demosAt('z-index/why-9999-still-loses', '?demos-wears=opacity'));
  });

  test('should lead back to part three’s page and on to part five’s page, by number and title, with the wear carried', async () => {
    render(<TestApp at={demosAt(contextTriggersPath, '?demos-wears=opacity')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous: 3. Why 9999 still loses', demosAt('z-index/why-9999-still-loses', '?demos-wears=opacity')],
      ['Next: 5. Why a fixed banner still loses', demosAt('z-index/why-a-fixed-banner-still-loses', '?demos-wears=opacity')]
    ]);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    expect(await demoTabs.title('Demos Z-index')).toBeInTheDocument();
  });

  test('should keep Z-index as the current tab', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Z-index']);
  });

  test('should send position: relative to its page at MDN', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'position: relative')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/position');
  });

  test('should send the reader to how position places a box to press position’s values', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    const part = await explanation.part(title);
    const passage = explanation.passageTelling(part, /is not enough on its own, and neither is absolute/);

    expect(explanation.linkNamed(passage, 'How position places a box')).toHaveAttribute('href', demosAt('z-index/how-position-places-a-box'));
  });

  test('should send z-index: 1 to its page at MDN', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'z-index: 1')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/z-index');
  });

  test('should send opacity: 0.9 to its page at MDN', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'opacity: 0.9')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/opacity');
  });

  test('should send transform: rotate(-1deg) to its page at MDN', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'transform: rotate(-1deg)')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/transform');
  });

  test('should send isolation: isolate to its page at MDN', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'isolation: isolate')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/isolation');
  });

  test('should open every MDN page it sends the reader to in a new tab, as the other z-index pages do', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);
    const part = await explanation.part(title);

    expect(explanation.linksTo(part, 'https://developer.mozilla.org/').map(link => link.getAttribute('target')))
      .toEqual(['_blank', '_blank', '_blank', '_blank', '_blank', '_blank']);
  });

  test('should open its passage on MDN’s whole list', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);
    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'the whole list'))
      .toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context');
  });
});

describe('what else forms a stacking context, on the tab', () => {
  test('should link its title to its page, with the wear carried', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-wears=opacity')}/>);

    const listing = partsPanel.entryOf(await partsPanel.find(), title);

    expect(explanation.linkNamed(listing, title)).toHaveAttribute('href', demosAt(contextTriggersPath, '?demos-wears=opacity'));
  });

  test('should leave card A’s exhibit to its page', async () => {
    render(<TestApp at={demosAt('z-index')}/>);
    await demoTabs.arrivedOn('Z-index');

    expect(contextTriggersExhibit.query()).not.toBeInTheDocument();
  });
});
