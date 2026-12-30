import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {Paths} from '@navigation';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {nestedContextExhibit} from '@pages/Demos/ZIndex/nestedContextPart/NestedContextExhibit/__test_support/nestedContextExhibit';
import {paintOrderExhibit} from '@pages/Demos/ZIndex/paintOrderPart/PaintOrderExhibit/__test_support/paintOrderExhibit';
import {zIndexTab} from '@pages/Demos/ZIndex/__test_support';
import {site} from '@pages/__test_support';
import {explanation} from '@pages/Demos/tutorial/__test_support';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {headingsOver} from '@__test_support/headingsOver';

const thirdOnTop = 'z-index/why-third-is-on-top';

describe('why Third is on top, on its own page', () => {
  test('should be named by the title its region holds, so a reader who jumps to the part hears which part it is', async () => {
    render(<TestApp at={demosAt(thirdOnTop)}/>);

    const part = await explanation.part('Why Third is on top');

    expect(explanation.partTitles(part)).toEqual(['Why Third is on top']);
  });

  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(thirdOnTop)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 1 of 8');
  });

  test('should raise the card the address names in its pile', async () => {
    render(<TestApp at={demosAt(thirdOnTop, '?demos-raised=second')}/>);

    const raised = await paintOrderExhibit.findCardRaised();

    expect(paintOrderExhibit.card(raised, 'Second')).toBeChecked();
  });

  test('should lead back to the accordions tab and on to the part after it, by number and title, with the raised card carried', async () => {
    render(<TestApp at={demosAt(thirdOnTop, '?demos-raised=second')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous tab: Accordions', demosAt('accordions', '?demos-raised=second')],
      ['Next: 2. How position places a box', demosAt('z-index/how-position-places-a-box', '?demos-raised=second')]
    ]);
  });

  test('should link the accordions tab its opener names', async () => {
    render(<TestApp at={demosAt(thirdOnTop)}/>);

    const page = await demoTabs.arrivedOn('Z-index');

    expect(demosPage.linksToTabsIn(page)).toEqual([['accordions tab', `${Paths.demos}accordions/`]]);
  });

  test('should lead back to the accordions tab', async () => {
    render(<TestApp at={demosAt(thirdOnTop)}/>);

    await partFoot.follow('Previous tab: Accordions');

    expect(appAddress.shown()).toBe(demosAt('accordions'));
  });

  test('should send the class its opener assumes to the accordions part that defines it', async () => {
    render(<TestApp at={demosAt(thirdOnTop)}/>);

    const page = await demoTabs.arrivedOn('Z-index');

    expect(demosPage.linksToPageIn(page, demosAt('accordions/a-box-remembers-the-fold')))
      .toContainEqual(['a class', demosAt('accordions/a-box-remembers-the-fold')]);
  });

  test('should send its gloss of class to the accordions part that defines it, by the part’s title', async () => {
    render(<TestApp at={demosAt(thirdOnTop)}/>);

    const page = await demoTabs.arrivedOn('Z-index');

    expect(demosPage.linksToPageIn(page, demosAt('accordions/a-box-remembers-the-fold')))
      .toContainEqual(['A box remembers the fold, and a rule reads it', demosAt('accordions/a-box-remembers-the-fold')]);
  });

  test('should link rules at its first use to the exhibit’s source on the accordions tab, with the raised card carried', async () => {
    render(<TestApp at={demosAt(thirdOnTop, '?demos-raised=second')}/>);

    await demoTabs.arrivedOn('Z-index');

    expect(demosPage.signpost('rules'))
      .toHaveAttribute('href', `${demosAt('accordions', '?demos-raised=second')}#exhibit-source-heading`);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={demosAt(thirdOnTop)}/>);

    expect(await demoTabs.title('Demos Z-index')).toBeInTheDocument();
  });

  test('should keep Z-index as the current tab', async () => {
    render(<TestApp at={demosAt(thirdOnTop)}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Z-index']);
  });

  test('an address naming no part of the z-index tab says there is no room there', async () => {
    render(<TestApp at={demosAt('z-index/why-first-is-on-top')}/>);

    expect(await site.roomSays('There is no room at this address.')).toBeVisible();
  });
});

describe('a z-index part’s page', () => {
  test('holds the eight parts beside the part, as the tab does', async () => {
    render(<TestApp at={demosAt('z-index/why-9999-still-loses')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.titlesIn(panel)).toEqual(['Why Third is on top', 'How position places a box',
      'Why 9999 still loses', 'What else forms a stacking context', 'Why a fixed banner still loses',
      'Why the popover wins', 'A modal with the dialog element', 'Let’s build this feature']);
  });

  test('marks the part the reader is on as the current page', async () => {
    render(<TestApp at={demosAt('z-index/why-9999-still-loses')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.currentIn(panel)).toHaveAccessibleName('Why 9999 still loses');
  });

  test('counts the parts beside the part alone, with no time', async () => {
    render(<TestApp at={demosAt('z-index/why-9999-still-loses')}/>);

    expect(await zIndexTab.size()).toBeInTheDocument();
  });

  test('leads from the panel to every part, with the reader’s choices carried', async () => {
    render(<TestApp at={demosAt('z-index/why-9999-still-loses', '?demos-raised=second')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.addressesIn(panel)).toEqual([
      demosAt('z-index/why-third-is-on-top', '?demos-raised=second'),
      demosAt('z-index/how-position-places-a-box', '?demos-raised=second'),
      demosAt('z-index/why-9999-still-loses', '?demos-raised=second'),
      demosAt('z-index/what-else-forms-a-stacking-context', '?demos-raised=second'),
      demosAt('z-index/why-a-fixed-banner-still-loses', '?demos-raised=second'),
      demosAt('z-index/why-the-popover-wins', '?demos-raised=second'),
      demosAt('z-index/a-modal-with-the-dialog-element', '?demos-raised=second'),
      demosAt('z-index/lets-build-this-feature', '?demos-raised=second')
    ]);
  });

  test('holds the panel before the part’s introduction and its first exhibit', async () => {
    render(<TestApp at={demosAt('z-index/why-9999-still-loses')}/>);

    const page = await explanation.part('Z-index');
    const part = explanation.partIn(page, 'Why 9999 still loses');
    const introduction = explanation.opener(part);
    const panel = await partsPanel.find();
    const exhibit = await nestedContextExhibit.find();

    expect(outOfReadingOrder([panel, introduction, exhibit])).toEqual([]);
  });

  test('leaves the part’s first exhibit under the part’s own title, not under the parts', async () => {
    render(<TestApp at={demosAt('z-index/why-9999-still-loses')}/>);

    expect(headingsOver.nearest(await nestedContextExhibit.find())).toBe('Why 9999 still loses');
  });

  test('lists the parts once, beside the part', async () => {
    render(<TestApp at={demosAt('z-index/why-9999-still-loses')}/>);

    await partsPanel.find();

    expect(demosPage.entriesLinking(/Why the popover wins$/)).toHaveLength(1);
  });
});

describe('the z-index tab’s panel', () => {
  test('counts its parts alone, with no time', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await demosPage.findSays('Eight parts')).toBeInTheDocument();
  });
});
