import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {freshBrowser} from '@__test_support/freshBrowser';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, partsIndex} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/PartFoot/__test_support/partFoot';
import {explanation, recipeFolds, recipeSteps} from '@pages/Demos/recipe/__test_support';
import {BannerButton} from '@pages/Demos/ZIndexDemo/BannerButton';
import {bannerPlacementExhibit} from '@pages/Demos/ZIndexDemo/BannerPlacementExhibit/__test_support/bannerPlacementExhibit';
import {siteBanners, zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const buildThisFeature = 'z-index/lets-build-this-feature';
const title = 'Let’s build this feature';

describe('let’s build this feature, on its own page', () => {
  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 8 of 8');
  });

  test('should say, in its lead-in, which button raises which banner', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    expect(await zIndexTab.leadIn()).toHaveTextContent('On this page a Save button in a little window raises one, ' +
      'and the Raise a banner button by the recipe raises the real one so you can watch it work.');
  });

  test('should link why Third is on top, the first part it assumes, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'Why Third is on top')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second'));
  });

  test('should link why the popover wins, the last part it assumes, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'Why the popover wins')).toHaveAttribute('href', demosAt('z-index/why-the-popover-wins', '?demos-raised=second'));
  });

  test('should link reducers.from to the accordions part that defines it, with the raised card carried', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?demos-raised=second')}/>);

    expect(explanation.linkNamed(await explanation.part(title), 'reducers.from'))
      .toHaveAttribute('href', demosAt('accordions/the-measured-height', '?demos-raised=second'));
  });

  test('should show the banner it builds', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    expect(await bannerPlacementExhibit.find()).toBeInTheDocument();
  });

  test('should lead back to a modal with the dialog element and on to the drag sort tab, with the raised card carried', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?demos-raised=second')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous: 7. A modal with the dialog element', demosAt('z-index/a-modal-with-the-dialog-element', '?demos-raised=second')],
      ['Next tab: Drag sort', demosAt('drag-and-drop', '?demos-raised=second')]
    ]);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    expect(await demoTabs.title('Demos Z-index')).toBeInTheDocument();
  });

  test('should keep Z-index as the current tab', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Z-index']);
  });
});

describe('the site’s banners, raised from let’s build this feature', () => {
  test('should wait for the page’s script', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}>
      <PageBuiltAheadOfTime><BannerButton/></PageBuiltAheadOfTime>
    </TestApp>);

    expect(await siteBanners.raiser()).toBeDisabled();
  });

  test('should show on the first press once the page’s script runs', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}>
      <PageBuiltAheadOfTime><BannerButton/></PageBuiltAheadOfTime>
    </TestApp>);
    await pageAheadOfTime.isTakenOver();

    await siteBanners.raisesHere();

    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(1);
  });

  test('should show after the reader chooses another side for them to come from', async () => {
    render(<TestApp at={demosAt(buildThisFeature)}/>);
    const stories = await zIndexTab.findFeatureStories();
    const story = await recipeFolds.press(stories, 'The user can have multiple banners');
    await zIndexTab.choose(story, 'entrance', 'Left');

    await siteBanners.raise();

    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(1);
  });

  test('should stay up when the reader goes to the part before and comes Back, and show one raised after that', async () => {
    const page = freshBrowser().tab();
    render(<TestApp at={demosAt(buildThisFeature)} cameFrom={demosAt('z-index')} page={page}/>);
    await siteBanners.raise();
    await partFoot.follow('Previous: 7. A modal with the dialog element');
    await explanation.part('A modal with the dialog element');

    page.goesThroughHistoryTo(demosAt(buildThisFeature));
    await appAddress.back();

    await explanation.part(title);
    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(1);
    await siteBanners.raise();
    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(2);
  });
});

describe('the stories of let’s build this feature', () => {
  test('should leave the address as it was when the reader opens one', async () => {
    render(<TestApp at={demosAt(buildThisFeature)} cameFrom={demosAt('z-index')}/>);
    const stories = await zIndexTab.findFeatureStories();

    const story = await recipeFolds.press(stories, 'The user can have multiple banners');

    expect(story).toHaveAttribute('open');
    await partFoot.follow('Previous: 7. A modal with the dialog element');
    const thePartBefore = await appAddress.movedOnFrom(demosAt(buildThisFeature));
    await appAddress.back();
    expect(await appAddress.movedOnFrom(thePartBefore)).toBe(demosAt(buildThisFeature));
  });

  test('should open the one a saved link names by the story’s record', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?news=top#news-top-story')}/>);

    const stories = await zIndexTab.findFeatureStories();

    await waitFor(() => expect(recipeFolds.fold(stories, 'The user sees the news over the page')).toHaveAttribute('open'));
  });
});

describe('let’s build this feature, on the tab', () => {
  test('should link its title to its page, with the raised card carried', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-raised=second')}/>);

    const listing = partsIndex.entryOf(await partsIndex.find(), title);

    expect(explanation.linkNamed(listing, title)).toHaveAttribute('href', demosAt(buildThisFeature, '?demos-raised=second'));
  });
});

describe('the gap step, on a term part one defines', () => {
  test('should link selector, with the stack growing downward, to part one’s page with the raised card carried', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?demos-raised=second&demos-stack=down')}/>);

    const step = await recipeSteps.findWords('Open a gap in the stack first');

    expect(explanation.linkNamed(step, 'selector')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second&demos-stack=down'));
  });

  test('should link selector, with the stack growing leftward, to part one’s page with the raised card carried', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?demos-raised=second&demos-stack=left')}/>);

    const step = await recipeSteps.findWords('Open a gap in the stack first');

    expect(explanation.linkNamed(step, 'selector')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second&demos-stack=left'));
  });
});
