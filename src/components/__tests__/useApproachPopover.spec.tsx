import {render} from '@testing-library/react';
import {FC} from 'react';
import {useApproachPopover} from '@components';
import {heldClock} from '@__test_support/heldClock';
import {moveToHear} from '../__test_support/moveToHear';

const Explained: FC<{autoFocus?: boolean}> = ({autoFocus}) => {
  const {opener, shown} = useApproachPopover();
  return <>
    <p><button {...opener} type="button" autoFocus={autoFocus}>Nf3</button></p>
    <p {...shown}>{moveToHear.inWords}</p>
  </>;
};

describe('words shown on approach', () => {
  test('should show once the mouse has rested on their button', async () => {
    heldClock.hold();
    render(<Explained/>);

    await moveToHear.mouseRests();
    await moveToHear.untilItWouldHaveShown();

    expect(moveToHear.words()).toBeVisible();
  });

  test('should hide once the mouse leaves their button', async () => {
    heldClock.hold();
    render(<Explained/>);
    await moveToHear.mouseRests();
    await moveToHear.untilItWouldHaveShown();
    expect(moveToHear.words()).toBeVisible();

    await moveToHear.mouseLeaves();

    expect(moveToHear.words()).not.toBeVisible();
  });

  test('should show at once when the keyboard reaches their button', async () => {
    render(<Explained/>);

    await moveToHear.pressesTab();

    expect(moveToHear.words()).toBeVisible();
  });

  test('should show at once when their button arrives with the focus', () => {
    render(<Explained autoFocus/>);

    expect(moveToHear.words()).toBeVisible();
  });

  test('should show again at once when their button, still focused, is pressed after the mouse has left it', async () => {
    heldClock.hold();
    render(<Explained autoFocus/>);
    await moveToHear.mouseCrosses();
    expect(moveToHear.words()).not.toBeVisible();

    await moveToHear.presses();

    expect(moveToHear.words()).toBeVisible();
  });

  test('should hide once the keyboard moves on from their button', async () => {
    render(<Explained/>);
    await moveToHear.pressesTab();
    expect(moveToHear.words()).toBeVisible();

    await moveToHear.pressesTab();

    expect(moveToHear.words()).not.toBeVisible();
  });

  test('should stay hidden when the mouse leaves before it has rested', async () => {
    heldClock.hold();
    render(<Explained/>);

    await moveToHear.mouseCrosses();
    await moveToHear.untilItWouldHaveShown();

    expect(moveToHear.words()).not.toBeVisible();
  });

  test('should go quietly when their button goes before they show', async () => {
    heldClock.hold();
    const {unmount} = render(<Explained/>);
    await moveToHear.mouseRests();

    unmount();
    await moveToHear.untilItWouldHaveShown();

    expect(moveToHear.words()).not.toBeInTheDocument();
  });
});
