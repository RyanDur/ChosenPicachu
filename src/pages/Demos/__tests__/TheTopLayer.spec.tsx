import {TestApp} from '@__test_support/TestApp';
import {paragraphOpening} from '@__test_support/paragraph';
import {Paths} from '@navigation';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/PartFoot/__test_support/partFoot';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {explanation, recipeFolds} from '@pages/Demos/recipe/__test_support';
import {paintOrderExhibit} from '@pages/Demos/ZIndexDemo/PaintOrderExhibit/__test_support/paintOrderExhibit';
import {bannerPlacementExhibit} from '@pages/Demos/ZIndexDemo/BannerPlacementExhibit/__test_support/bannerPlacementExhibit';
import {pileExhibit} from '@pages/Demos/ZIndexDemo/PileExhibit/__test_support/pileExhibit';
import {siteBanners, zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const buildThisFeature = 'z-index/lets-build-this-feature';

describe('the top layer', () => {
  test('the user raises a banner from the demo', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    await siteBanners.raise();

    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(1);
  });

  test('every press stacks another banner', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    await siteBanners.raise();
    await siteBanners.raise();
    await siteBanners.raise();

    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(3);
  });

  test('should head a story The user can have multiple banners', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    expect(await demoPage.findTitle('The user can have multiple banners')).toBeVisible();
  });

  test('the tutorial follows its stack dial', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);
    const tutorial = await zIndexTab.findFeatureStories();

    const many = recipeFolds.fold(tutorial, 'The user can have multiple banners');
    expect(many).toHaveTextContent('the stack grows downward, so the track is a row.');

    await zIndexTab.choose(tutorial, 'stack', 'Left');

    expect(many).toHaveTextContent('the stack grows leftward, so the track is a column.');
  });

  test('the pile starts on its block step', async () => {
    render(<TestApp at={demosAt('accordions')}/>);
    await demoTabs.open('Z-index');

    expect(await pileExhibit.step('1 · Block')).toBeChecked();
  });

  test('the tab’s pile saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt('z-index', '?pile=overlap')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=overlap$/));
    expect(await pileExhibit.verdict()).toMatch(/^Third is on top\. It comes last in the code\.$/);
  });

  test('the tab’s pile saved with the old name for its lines opens with the lines in that order, and reads with the new name', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=overlap&lines=third,first,second')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=overlap&demos-lines=third,first,second$/));
    expect(await pileExhibit.verdict()).toMatch(/^Second is on top\. It comes last in the code\.$/);
  });

  test('the button on part one’s pile spreads the cards and offers to collapse them', async () => {
    render(<TestApp at={demosAt('z-index/why-third-is-on-top')}/>);

    await paintOrderExhibit.expandCards();

    expect(paintOrderExhibit.collapseOnOffer()).toBeInTheDocument();
    expect(paintOrderExhibit.expandOnOffer()).not.toBeInTheDocument();
  });
});

describe('the banner tutorial’s walked-through story', () => {
  const arriveAtTheTutorial = async (): Promise<HTMLElement> => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);
    return zIndexTab.findFeatureStories();
  };

  test('should link the term user story where it is defined', async () => {
    await arriveAtTheTutorial();

    expect(explanation.linkNamed(paragraphOpening(/^A user story is a card, a conversation and a confirmation/), 'user story')).toHaveAttribute('href', 'https://initialcapacity.io/insights/user-story');
  });

  test('should put the banner’s exhibit before the first story', async () => {
    const tutorial = await arriveAtTheTutorial();

    expect(outOfReadingOrder([
      await bannerPlacementExhibit.find(),
      recipeFolds.fold(tutorial, 'The user sees the news over the page')
    ])).toEqual([]);
  });
});

describe('the banner tutorial’s first story', () => {
  const story = 'The user sees the news over the page';

  test('should link the first story up to Why 9999 still loses, Why a fixed banner still loses and What else forms a stacking context', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);
    const news = recipeFolds.fold(await zIndexTab.findFeatureStories(), story);

    expect(explanation.linkNamed(news, 'Why 9999 still loses')).toHaveAttribute('href', demosAt('z-index/why-9999-still-loses'));
    expect(explanation.linkNamed(news, 'Why a fixed banner still loses')).toHaveAttribute('href', demosAt('z-index/why-a-fixed-banner-still-loses'));
    expect(explanation.linkNamed(news, 'What else forms a stacking context')).toHaveAttribute('href', demosAt('z-index/what-else-forms-a-stacking-context'));
  });

  test('should head each step with what happens', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);
    const news = await recipeFolds.press(await zIndexTab.findFeatureStories(), story);

    expect(recipeFolds.stepTitles(news))
      .toEqual(['Make the panel a popover', 'Show it when there is news', 'Place the panel with two class names', 'Style each banner']);
  });

});

describe('the banner tutorial’s second story', () => {
  const story = 'The user can have multiple banners';

  test('should head each step with what happens', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?demos-stack=left')}/>);
    const many = await recipeFolds.press(await zIndexTab.findFeatureStories(), story);

    expect(recipeFolds.stepTitles(many)).toEqual([
      'Skip a message that is already up',
      'Open a gap in the stack first',
      'Slide in from off screen',
      'Slide out, then close the gap'
    ]);
  });

});

describe('the z-index tab’s introduction', () => {
  test('should link the tab it assumes, and each term it assumes to the accordions part that defines it', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await demoTabs.assumedLinks('Z-index')).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['a class', demosAt('accordions/a-box-remembers-the-fold')],
      ['a custom property', demosAt('accordions/the-measured-height')],
      ['reducers.from', demosAt('accordions/the-measured-height')]
    ]);
  });
});

describe('the links to other tabs', () => {
  test('should link the accordions tab it names to that tab', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const tab = await demoTabs.arrivedOn('Z-index');

    expect(demoPage.linksToTabsIn(tab)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('should link, on let’s build this feature’s page, the dials it glosses to the tab that defines them', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    const tab = await demoTabs.arrivedOn('Z-index');

    expect(demoPage.linksToTabsIn(tab)).toEqual([['dials', `${Paths.demos}accordions/`]]);
  });

  test('should lead on, from let’s build this feature’s page, to the drag sort tab', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    await partFoot.follow('Next tab: Drag sort');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });

  test('should link custom property, where the banner’s steps gloss it, to the accordions part that defines it', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    const tab = await demoTabs.arrivedOn('Z-index');

    expect(demoPage.linksToPageIn(tab, demosAt('accordions/the-measured-height')))
      .toContainEqual(['custom property', demosAt('accordions/the-measured-height')]);
  });
});
