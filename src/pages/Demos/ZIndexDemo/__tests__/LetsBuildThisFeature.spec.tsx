import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, demoTabs, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {explanation, recipeSteps} from '@pages/Demos/Recipe/__test_support';
import {zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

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

    expect(await zIndexTab.findBannerExhibit()).toBeInTheDocument();
  });

  test('should lead back to a modal with the dialog element and on to the drag sort tab, with the raised card carried', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?demos-raised=second')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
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
