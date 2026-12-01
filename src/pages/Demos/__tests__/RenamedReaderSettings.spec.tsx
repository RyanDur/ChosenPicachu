import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt, demosAt} from '@pages/Demos/__test_support';

const choice = async (dial: string, words: string): Promise<HTMLElement> => {
  const [first] = await screen.findAllByRole('group', {name: dial});
  return within(first).getByRole('radio', {name: words});
};

const readsAs = async (search: RegExp): Promise<void> => {
  await waitFor(() => expect(appAddress.search()).toHaveTextContent(search));
};

const dragSort = 'drag-and-drop';
const buildThisFeature = 'z-index/lets-build-this-feature';
const howPosition = 'z-index/how-position-places-a-box';

describe('a link saved with the old name of a reader setting', () => {
  test('opens at the pace it saved, and the pace dial writes the new name', async () => {
    render(<TestApp at={demosAt(dragSort, '?pace=lazy')}/>);

    await readsAs(/^\?demos-pace=lazy$/);
    expect(await choice('pace', 'Lazy')).toBeChecked();
    await userEvent.click(await choice('pace', 'Eager'));
    await readsAs(/^\?demos-pace=eager$/);
  });

  test('opens with the origin it saved, and the origin dial writes the new name', async () => {
    render(<TestApp at={demosAt(dragSort, '?origin=keep')}/>);

    await readsAs(/^\?demos-origin=keep$/);
    expect(await choice('origin', 'Keep')).toBeChecked();
    await userEvent.click(await choice('origin', 'Hide'));
    await readsAs(/^\?demos-origin=hide$/);
  });

  test('opens with the motion it saved, and the motion dial writes the new name', async () => {
    render(<TestApp at={demosAt(dragSort, '?motion=static')}/>);

    await readsAs(/^\?demos-motion=static$/);
    expect(await choice('motion', 'Static')).toBeChecked();
    await userEvent.click(await choice('motion', 'Animate'));
    await readsAs(/^\?demos-motion=animated$/);
  });

  test('opens in the world it saved, and the world dial writes the new name', async () => {
    render(<TestApp at={demosAt('tables/menu', '?world=vanilla')}/>);

    await readsAs(/^\?demos-world=vanilla$/);
    expect(await choice('world', 'Vanilla')).toBeChecked();
    await userEvent.click(await choice('world', 'React'));
    await readsAs(/^\?demos-world=react$/);
  });

  test('opens on the track it saved, and the track dial writes the new name', async () => {
    render(<TestApp at={demosAt('tables/column', '?track=keyboard')}/>);

    await readsAs(/^\?demos-track=keyboard$/);
    expect(await choice('input track', 'By keyboard')).toBeChecked();
    await userEvent.click(await choice('input track', 'By pointer'));
    await readsAs(/^\?demos-track=pointer$/);
  });

  test('opens with the fold type it saved, and the fold type dial writes the new name', async () => {
    render(<TestApp at={demosAt('accordions', '?type=inclusive')}/>);

    await readsAs(/^\?demos-type=inclusive$/);
    expect(await choice('fold type', 'Inclusive')).toBeChecked();
    await userEvent.click(await choice('fold type', 'Exclusive'));
    await readsAs(/^\?demos-type=exclusive$/);
  });

  test('opens with the fold motion it saved, and the fold motion dial writes the new name', async () => {
    render(<TestApp at={demosAt('accordions/the-measured-height', '?style=drawer')}/>);

    await readsAs(/^\?demos-style=drawer$/);
    expect(await choice('fold motion', 'Drawer')).toBeChecked();
    await userEvent.click(await choice('fold motion', 'Static'));
    await readsAs(/^\?demos-style=static$/);
  });

  test('opens with the side it saved, and the side dial writes the new name', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?side=bottom')}/>);

    await readsAs(/^\?demos-side=bottom$/);
    expect(await choice('side', 'Bottom')).toBeChecked();
    await userEvent.click(await choice('side', 'Middle'));
    await readsAs(/^\?demos-side=middle$/);
  });

  test('opens with the alignment it saved, and the align dial writes the new name', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?align=right')}/>);

    await readsAs(/^\?demos-align=right$/);
    expect(await choice('align', 'Right')).toBeChecked();
    await userEvent.click(await choice('align', 'Left'));
    await readsAs(/^\?demos-align=left$/);
  });

  test('opens with the entrance it saved, and the entrance dial writes the new name', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?enter=right')}/>);

    await readsAs(/^\?demos-enter=right$/);
    expect(await choice('entrance', 'Right')).toBeChecked();
    await userEvent.click(await choice('entrance', 'Below'));
    await readsAs(/^\?demos-enter=below$/);
  });

  test('opens with the stack it saved, and the stack dial writes the new name', async () => {
    render(<TestApp at={demosAt(buildThisFeature, '?stack=up')}/>);

    await readsAs(/^\?demos-stack=up$/);
    expect(await choice('stack', 'Up')).toBeChecked();
    await userEvent.click(await choice('stack', 'Left'));
    await readsAs(/^\?demos-stack=left$/);
  });

  test('opens with what card A wore, and the wears dial writes the new name', async () => {
    render(<TestApp at={demosAt('z-index/what-else-forms-a-stacking-context', '?wears=opacity')}/>);

    await readsAs(/^\?demos-wears=opacity$/);
    expect(await choice('Card A wears', 'opacity: 0.9')).toBeChecked();
    await userEvent.click(await choice('Card A wears', 'nothing'));
    await readsAs(/^\?demos-wears=nothing$/);
  });

  test('opens with the parts as it left them, and the parts button writes the new name', async () => {
    render(<TestApp at={demosAt('tables', '?parts=hidden')}/>);

    await readsAs(/^\?demos-parts=hidden$/);
    const showParts = await screen.findByRole('button', {name: 'Show parts'});
    expect(showParts).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(showParts);
    await readsAs(/^\?demos-parts=shown$/);
  });

  test('opens on the chart it saved, and the chart dial writes the new name', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart', '?demos-parts=hidden&builds=candles')}/>);

    await readsAs(/^\?demos-parts=hidden&demos-builds=candles$/);
    expect(await choice('The chart this tutorial builds', 'candles')).toBeChecked();
    await userEvent.click(await choice('The chart this tutorial builds', 'the pie'));
    await readsAs(/^\?demos-parts=hidden&demos-builds=pie$/);
  });

  test('opens with Second where it saved it, and the position dial writes the new name', async () => {
    render(<TestApp at={demosAt(howPosition, '?second-position=absolute')}/>);

    await readsAs(/^\?demos-second-position=absolute$/);
    expect(await choice('Second’s position is', 'absolute')).toBeChecked();
    await userEvent.click(await choice('Second’s position is', 'relative'));
    await readsAs(/^\?demos-second-position=relative$/);
  });

  test('opens with Second’s parent as it saved it, and the parent dial writes the new name', async () => {
    render(<TestApp at={demosAt(howPosition, '?demos-second-position=absolute&parent-position=not-positioned')}/>);

    await readsAs(/^\?demos-second-position=absolute&demos-parent-position=not-positioned$/);
    expect(await choice('And its parent is', 'not positioned')).toBeChecked();
    await userEvent.click(await choice('And its parent is', 'position: relative'));
    await readsAs(/^\?demos-second-position=absolute&demos-parent-position=positioned$/);
  });
});
