import {render} from '@testing-library/react';
import {FC} from 'react';
import {useApproachPopover} from '@components';
import {heldClock} from '@__test_support/heldClock';
import {movePopover} from '../__test_support/movePopover';

const Explained: FC<{autoFocus?: boolean}> = ({autoFocus}) => {
  const {opener, shown} = useApproachPopover();
  return <>
    <p><button {...opener} type="button" autoFocus={autoFocus}>Nf3</button></p>
    <p {...shown}>{movePopover.inWords}</p>
  </>;
};

describe('words shown on approach', () => {
  test('should show once the mouse has rested on their button', async () => {
    heldClock.hold();
    render(<Explained/>);

    await movePopover.mouseRests();
    await movePopover.untilItWouldHaveShown();

    expect(movePopover.words()).toBeVisible();
  });

  test('should hide once the mouse leaves their button', async () => {
    heldClock.hold();
    render(<Explained/>);
    await movePopover.mouseRests();
    await movePopover.untilItWouldHaveShown();
    expect(movePopover.words()).toBeVisible();

    await movePopover.mouseLeaves();

    expect(movePopover.words()).not.toBeVisible();
  });

  test('should show at once when the keyboard reaches their button', async () => {
    render(<Explained/>);

    await movePopover.pressesTab();

    expect(movePopover.words()).toBeVisible();
  });

  test('should show at once when their button arrives with the focus', () => {
    render(<Explained autoFocus/>);

    expect(movePopover.words()).toBeVisible();
  });

  test('should show again at once when their button, still focused, is pressed after the mouse has left it', async () => {
    heldClock.hold();
    render(<Explained autoFocus/>);
    await movePopover.mouseCrosses();
    expect(movePopover.words()).not.toBeVisible();

    await movePopover.presses();

    expect(movePopover.words()).toBeVisible();
  });

  test('should hide once the keyboard moves on from their button', async () => {
    render(<Explained/>);
    await movePopover.pressesTab();
    expect(movePopover.words()).toBeVisible();

    await movePopover.pressesTab();

    expect(movePopover.words()).not.toBeVisible();
  });

  test('should stay hidden when the mouse leaves before it has rested', async () => {
    heldClock.hold();
    render(<Explained/>);

    await movePopover.mouseCrosses();
    await movePopover.untilItWouldHaveShown();

    expect(movePopover.words()).not.toBeVisible();
  });

  test('should go quietly when their button goes before they show', async () => {
    heldClock.hold();
    const {unmount} = render(<Explained/>);
    await movePopover.mouseRests();

    unmount();
    await movePopover.untilItWouldHaveShown();

    expect(movePopover.words()).not.toBeInTheDocument();
  });
});
