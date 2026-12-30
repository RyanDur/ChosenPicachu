import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {freshBrowser} from '@__test_support/freshBrowser';
import {Paths} from '@navigation';
import {readingOrder} from '@__test_support/readingOrder';
import {paragraphs} from '@__test_support/paragraphs';
import {pageTakeover} from '@__test_support/pageTakeover';
import {PrerenderedPage} from '@__test_support/PrerenderedPage';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {explanation, tutorialFolds, tutorialSteps} from '@pages/Demos/tutorial/__test_support';
import {BannerButton} from '@pages/Demos/ZIndex/popoverFeaturesPart/BannerButton';
import {bannerPlacementExhibit} from '@pages/Demos/ZIndex/popoverFeaturesPart/BannerPlacementExhibit/__test_support/bannerPlacementExhibit';
import {popoverFeaturesPart} from '@pages/Demos/ZIndex/popoverFeaturesPart/__test_support/popoverFeaturesPart';
import {siteBanners} from '@pages/Demos/ZIndex/popoverFeaturesPart/__test_support/siteBanners';
import {zIndexTab} from '@pages/Demos/ZIndex/__test_support';

const popoverFeaturesPath = 'z-index/lets-build-this-feature';
const title = 'Let’s build this feature';

describe('let’s build this feature, on its own page', () => {
  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 8 of 8');
  });

  test('should say, in its lead-in, which button raises which banner', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await popoverFeaturesPart.leadIn()).toHaveTextContent('On this page a Save button in a little window raises one, ' +
      'and the Raise a banner button further down raises the real one so you can watch it work.');
  });

  test('should link why Third is on top, the first part it assumes, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'Why Third is on top')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second'));
  });

  test('should link why the popover wins, the last part it assumes, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'Why the popover wins')).toHaveAttribute('href', demosAt('z-index/why-the-popover-wins', '?demos-raised=second'));
  });

  test('should link reducers.from to the accordions part that defines it, with the raised card carried', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-raised=second')}/>);

    expect(explanation.linkNamed(await explanation.part(title), 'reducers.from'))
      .toHaveAttribute('href', demosAt('accordions/the-measured-height', '?demos-raised=second'));
  });

  test('should show the banner it builds', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.find()).toBeInTheDocument();
  });

  test('should lead back to a modal with the dialog element and on to the drag sort tab, with the raised card carried', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-raised=second')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous: 7. A modal with the dialog element', demosAt('z-index/a-modal-with-the-dialog-element', '?demos-raised=second')],
      ['Next tab: Drag sort', demosAt('drag-and-drop', '?demos-raised=second')]
    ]);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await demoTabs.title('Demos Z-index')).toBeInTheDocument();
  });

  test('should keep Z-index as the current tab', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Z-index']);
  });
});

describe('the site’s banners, raised from let’s build this feature', () => {
  test('the user raises a banner from the demo', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await siteBanners.raise();

    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(1);
  });

  test('every press stacks another banner', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await siteBanners.raise();
    await siteBanners.raise();
    await siteBanners.raise();

    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(3);
  });

  test('should wait for the page’s script', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}>
      <PrerenderedPage><BannerButton/></PrerenderedPage>
    </TestApp>);

    expect(await siteBanners.raiser()).toBeDisabled();
  });

  test('should show on the first press once the page’s script runs', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}>
      <PrerenderedPage><BannerButton/></PrerenderedPage>
    </TestApp>);
    await pageTakeover.happens();

    await siteBanners.raisesHere();

    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(1);
  });

  test('should show after the reader chooses another side for them to come from', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    const stories = await popoverFeaturesPart.findFeatureStories();
    const story = await tutorialFolds.press(stories, 'The user can have multiple banners');
    await popoverFeaturesPart.choose(story, 'entrance', 'Left');

    await siteBanners.raise();

    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(1);
  });

  test('should stay up when the reader goes to the part before and comes Back, and show one raised after that', async () => {
    const page = freshBrowser().tab();
    render(<TestApp at={demosAt(popoverFeaturesPath)} cameFrom={demosAt('z-index')} page={page}/>);
    await siteBanners.raise();
    await partFoot.follow('Previous: 7. A modal with the dialog element');
    await explanation.part('A modal with the dialog element');

    page.goesThroughHistoryTo(demosAt(popoverFeaturesPath));
    await appAddress.back();

    await explanation.part(title);
    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(1);
    await siteBanners.raise();
    expect(siteBanners.standingIn(await siteBanners.stack())).toHaveLength(2);
  });
});

describe('the stories of let’s build this feature', () => {
  test('should link the term user story where it is defined', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    await popoverFeaturesPart.findFeatureStories();

    expect(explanation.linkNamed(paragraphs.opening(/^A user story is a card, a conversation and a confirmation/), 'user story')).toHaveAttribute('href', 'https://initialcapacity.io/insights/user-story');
  });

  test('should put the banner’s exhibit before the first story', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    const tutorial = await popoverFeaturesPart.findFeatureStories();

    expect(readingOrder.breaks([
      await bannerPlacementExhibit.find(),
      tutorialFolds.fold(tutorial, 'The user sees the news over the page')
    ])).toEqual([]);
  });

  test('should head a story The user can have multiple banners', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await demosPage.findTitle('The user can have multiple banners')).toBeVisible();
  });

  test('should link the first story up to Why 9999 still loses, Why a fixed banner still loses and What else forms a stacking context', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    const news = tutorialFolds.fold(await popoverFeaturesPart.findFeatureStories(), 'The user sees the news over the page');

    expect(explanation.linkNamed(news, 'Why 9999 still loses')).toHaveAttribute('href', demosAt('z-index/why-9999-still-loses'));
    expect(explanation.linkNamed(news, 'Why a fixed banner still loses')).toHaveAttribute('href', demosAt('z-index/why-a-fixed-banner-still-loses'));
    expect(explanation.linkNamed(news, 'What else forms a stacking context')).toHaveAttribute('href', demosAt('z-index/what-else-forms-a-stacking-context'));
  });

  test('should head each step of the first with what happens', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    const news = await tutorialFolds.press(await popoverFeaturesPart.findFeatureStories(), 'The user sees the news over the page');

    expect(tutorialFolds.stepTitles(news))
      .toEqual(['Make the panel a popover', 'Show it when there is news', 'Place the panel with two class names', 'Style each banner']);
  });

  test('should head each step of the second with what happens', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-stack=left')}/>);
    const many = await tutorialFolds.press(await popoverFeaturesPart.findFeatureStories(), 'The user can have multiple banners');

    expect(tutorialFolds.stepTitles(many)).toEqual([
      'Skip a message that is already up',
      'Open a gap in the stack first',
      'Slide in from off screen',
      'Slide out, then close the gap'
    ]);
  });

  test('the tutorial follows its stack dial', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    const tutorial = await popoverFeaturesPart.findFeatureStories();

    const many = tutorialFolds.fold(tutorial, 'The user can have multiple banners');
    expect(many).toHaveTextContent('the stack grows downward, so the track is a row.');

    await popoverFeaturesPart.choose(tutorial, 'stack', 'Left');

    expect(many).toHaveTextContent('the stack grows leftward, so the track is a column.');
  });

  test('should leave the address as it was when the reader opens one', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)} cameFrom={demosAt('z-index')}/>);
    const stories = await popoverFeaturesPart.findFeatureStories();

    const story = await tutorialFolds.press(stories, 'The user can have multiple banners');

    expect(story).toHaveAttribute('open');
    await partFoot.follow('Previous: 7. A modal with the dialog element');
    const thePartBefore = await appAddress.movedOnFrom(demosAt(popoverFeaturesPath));
    await appAddress.back();
    expect(await appAddress.movedOnFrom(thePartBefore)).toBe(demosAt(popoverFeaturesPath));
  });

  test('should open the one a saved link names by the story’s record', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?news=top#news-top-story')}/>);

    const stories = await popoverFeaturesPart.findFeatureStories();

    await waitFor(() => expect(tutorialFolds.fold(stories, 'The user sees the news over the page')).toHaveAttribute('open'));
  });
});

describe('let’s build this feature, on the tab', () => {
  test('should link its title to its page, with the raised card carried', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-raised=second')}/>);

    const listing = partsPanel.entryOf(await partsPanel.find(), title);

    expect(explanation.linkNamed(listing, title)).toHaveAttribute('href', demosAt(popoverFeaturesPath, '?demos-raised=second'));
  });
});

describe('the gap step, on a term part one defines', () => {
  test('should link selector, with the stack growing downward, to part one’s page with the raised card carried', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-raised=second&demos-stack=down')}/>);

    const step = await tutorialSteps.findWords('Open a gap in the stack first');

    expect(explanation.linkNamed(step, 'selector')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second&demos-stack=down'));
  });

  test('should link selector, with the stack growing leftward, to part one’s page with the raised card carried', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-raised=second&demos-stack=left')}/>);

    const step = await tutorialSteps.findWords('Open a gap in the stack first');

    expect(explanation.linkNamed(step, 'selector')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second&demos-stack=left'));
  });
});

describe('the links let’s build this feature gives to other tabs', () => {
  test('should link, on let’s build this feature’s page, the dials it glosses to the tab that defines them', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    const tab = await demoTabs.arrivedOn('Z-index');

    expect(demosPage.linksToTabsIn(tab)).toEqual([['dials', `${Paths.demos}accordions/`]]);
  });

  test('should link custom property, where the banner’s steps gloss it, to the accordions part that defines it', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    const tab = await demoTabs.arrivedOn('Z-index');

    expect(demosPage.linksToPageIn(tab, demosAt('accordions/the-measured-height')))
      .toContainEqual(['custom property', demosAt('accordions/the-measured-height')]);
  });

  test('should lead on, from let’s build this feature’s page, to the drag sort tab', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await partFoot.follow('Next tab: Drag sort');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });
});
