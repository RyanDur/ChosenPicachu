import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {explanation} from '@pages/Demos/tutorial/__test_support';
import {zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const fixedBanner = 'z-index/why-a-fixed-banner-still-loses';
const title = 'Why a fixed banner still loses';

describe('why a fixed banner still loses, on its own page', () => {
  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 5 of 8');
  });

  test('should link why 9999 still loses, which it builds on, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'Why 9999 still loses')).toHaveAttribute('href', demosAt('z-index/why-9999-still-loses', '?demos-raised=second'));
  });

  test('should link what else forms a stacking context, which it builds on, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'What else forms a stacking context'))
      .toHaveAttribute('href', demosAt('z-index/what-else-forms-a-stacking-context', '?demos-raised=second'));
  });

  test('should link stacking context, at its first use, to the tab’s page, which defines it', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'stacking context')).toHaveAttribute('href', `${Paths.demos}z-index/`);
  });

  test('should ask which card is on top', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await explanation.part('Which card is on top?')).toBeInTheDocument();
  });

  test('should title which card is on top as a section of the part, a level below the part’s title', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(explanation.sectionTitles(await explanation.part(title))).toContain('Which card is on top?');
  });

  test('should lead back to part four’s page and on to part six’s page, by number and title, with the raised card carried', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-raised=second')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous: 4. What else forms a stacking context', demosAt('z-index/what-else-forms-a-stacking-context', '?demos-raised=second')],
      ['Next: 6. Why the popover wins', demosAt('z-index/why-the-popover-wins', '?demos-raised=second')]
    ]);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await demoTabs.title('Demos Z-index')).toBeInTheDocument();
  });

  test('should keep Z-index as the current tab', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Z-index']);
  });

  test('should link the list it compares itself with to that list’s page, with the raised card carried', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-raised=second')}/>);

    const part = await explanation.part(title);
    const passage = explanation.saying(part, /^The banner in the exhibit meets what the list in/);

    expect(explanation.linkNamed(passage, 'What else forms a stacking context')).toHaveAttribute('href', demosAt('z-index/what-else-forms-a-stacking-context', '?demos-raised=second'));
  });
});

describe('why a fixed banner still loses, on the tab', () => {
  test('should link its title to its page, with the raised card carried', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-raised=second')}/>);

    const listing = partsPanel.entryOf(await partsPanel.find(), title);

    expect(explanation.linkNamed(listing, title)).toHaveAttribute('href', demosAt(fixedBanner, '?demos-raised=second'));
  });
});
