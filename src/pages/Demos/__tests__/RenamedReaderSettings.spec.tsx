import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {demosPage, demosAt, dials} from '@pages/Demos/__test_support';
import {partsHead} from '@pages/Demos/PartsLayout/PartsHead/__test_support/partsHead';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';

const readsAs = async (search: RegExp): Promise<void> => {
  await waitFor(() => expect(demosPage.urlSearch()).toHaveTextContent(search));
};

const dragSort = 'drag-and-drop';
const popoverFeaturesPath = 'z-index/lets-build-this-feature';
const positionPath = 'z-index/how-position-places-a-box';

describe('a link saved with the old name of a reader setting', () => {
  test('opens on Making room, on the drop, when it saved the retired lazy pace', async () => {
    render(<TestApp at={demosAt(dragSort, '?pace=lazy')}/>);

    await waitFor(() => expect(appAddress.shown()).toBe(demosAt('drag-and-drop/making-room', '?demos-makes-room=drop')));
  });

  test('opens part 5 with the item as it saved it, now that keeping or hiding it is part 5’s choice', async () => {
    const from = demosAt(dragSort, '?origin=keep');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from))
      .toBe(demosAt('drag-and-drop/the-item-left-behind', '?demos-left-behind=stays'));
  });

  test('opens part 6 on the motion it saved, now that the motion is part 6’s choice', async () => {
    const from = demosAt(dragSort, '?motion=static');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from))
      .toBe(demosAt('drag-and-drop/sliding-the-neighbors', '?demos-changes-place=jumps'));
  });

  test('opens in the world it saved, and the world dial writes the new name', async () => {
    render(<TestApp at={demosAt('tables/menu', '?world=vanilla')}/>);

    await readsAs(/^\?demos-world=vanilla$/);
    expect(await dials.choice('world', 'Vanilla')).toBeChecked();
    await dials.choose('world', 'React');
    await readsAs(/^\?demos-world=react$/);
  });

  test('opens with the fold type it saved, and the fold type dial writes the new name', async () => {
    render(<TestApp at={demosAt('accordions', '?type=inclusive')}/>);

    await readsAs(/^\?demos-fold-type=inclusive$/);
    expect(await dials.choice('fold type', 'Inclusive')).toBeChecked();
    await dials.choose('fold type', 'Exclusive');
    await readsAs(/^\?demos-fold-type=exclusive$/);
  });

  test('opens with the fold motion it saved, and the fold motion dial writes the new name', async () => {
    render(<TestApp at={demosAt('accordions/the-measured-height', '?style=drawer')}/>);

    await readsAs(/^\?demos-fold-motion=drawer$/);
    expect(await dials.choice('fold motion', 'Drawer')).toBeChecked();
    await dials.choose('fold motion', 'Static');
    await readsAs(/^\?demos-fold-motion=static$/);
  });

  test('opens with the entrance it saved, and the entrance dial writes the new name', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?enter=right')}/>);

    await readsAs(/^\?demos-enter=right$/);
    expect(await dials.choice('entrance', 'Right')).toBeChecked();
    await dials.choose('entrance', 'Below');
    await readsAs(/^\?demos-enter=below$/);
  });

  test('opens with the stack it saved, and the stack dial writes the new name', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?stack=up')}/>);

    await readsAs(/^\?demos-stack=up$/);
    expect(await dials.choice('stack', 'Up')).toBeChecked();
    await dials.choose('stack', 'Left');
    await readsAs(/^\?demos-stack=left$/);
  });

  test('opens with what card A wore, and the wears dial writes the new name', async () => {
    render(<TestApp at={demosAt('z-index/what-else-forms-a-stacking-context', '?wears=opacity')}/>);

    await readsAs(/^\?demos-wears=opacity$/);
    expect(await dials.choice('Card A wears', 'opacity: 0.9')).toBeChecked();
    await dials.choose('Card A wears', 'nothing');
    await readsAs(/^\?demos-wears=nothing$/);
  });

  test('opens with the parts as it left them, and the parts button writes the new name', async () => {
    render(<TestApp at={demosAt('tables', '?parts=hidden')}/>);

    await readsAs(/^\?demos-parts=hidden$/);
    expect(await partsHead.offersShowParts()).toBeVisible();
    await partsHead.showParts();
    await readsAs(/^\?demos-parts=shown$/);
  });

  test('opens on the chart it saved, and the chart dial writes the new name', async () => {
    render(<TestApp at={demosAt('charts', '?parts=hidden&builds=candles')}/>);

    await readsAs(/^\?demos-parts=hidden&demos-builds=candles$/);
    expect(await dials.choice('The chart this tutorial builds', 'candles')).toBeChecked();
    await dials.choose('The chart this tutorial builds', 'the pie');
    await readsAs(/^\?demos-parts=hidden&demos-builds=pie$/);
  });

  test('opens with Second where it saved it, and the position dial writes the new name', async () => {
    render(<TestApp at={demosAt(positionPath, '?second-position=absolute')}/>);

    await readsAs(/^\?demos-second-position=absolute$/);
    expect(await dials.choice('Second’s position is', 'absolute')).toBeChecked();
    await dials.choose('Second’s position is', 'relative');
    await readsAs(/^\?demos-second-position=relative$/);
  });

  test('opens with Second’s parent as it saved it, and the parent dial writes the new name', async () => {
    render(<TestApp at={demosAt(positionPath, '?second-position=absolute&parent-position=not-positioned')}/>);

    await readsAs(/^\?demos-second-position=absolute&demos-parent-position=not-positioned$/);
    expect(await dials.choice('And its parent is', 'not positioned')).toBeChecked();
    await dials.choose('And its parent is', 'position: relative');
    await readsAs(/^\?demos-second-position=absolute&demos-parent-position=positioned$/);
  });
});

describe('a link saved with a setting the demos no longer offer', () => {
  test('drops the side and the alignment, so no tab link carries them, and keeps the settings that live', async () => {
    render(<TestApp at={demosAt('tables', '?demos-side=bottom&demos-align=right&side=top&align=left&demos-parts=hidden')}/>);

    await readsAs(/^\?demos-parts=hidden$/);
    expect((await demoTabs.addresses()).filter(address => /side|align/.test(address ?? ''))).toEqual([]);
  });

  test('drops the input track saved by its old name, so no tab link carries it, and keeps the settings that live', async () => {
    render(<TestApp at={demosAt('tables/row', '?track=keyboard&demos-world=vanilla')}/>);

    await readsAs(/^\?demos-world=vanilla$/);
    expect((await demoTabs.addresses()).filter(address => /track/.test(address ?? ''))).toEqual([]);
  });

  test('drops the input track saved by its new name, so no tab link carries it', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-track=keyboard&demos-world=vanilla')}/>);

    await readsAs(/^\?demos-world=vanilla$/);
    expect((await demoTabs.addresses()).filter(address => /track/.test(address ?? ''))).toEqual([]);
  });
});
