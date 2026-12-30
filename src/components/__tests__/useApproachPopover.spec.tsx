import {render} from '@testing-library/react';
import {FC} from 'react';
import {useApproachPopover} from '@components';
import {heldClock} from '@__test_support/heldClock';
import {approachPopover} from '../__test_support/approachPopover';

const Explained: FC<{autoFocus?: boolean}> = ({autoFocus}) => {
  const {opener, shown} = useApproachPopover();
  return <>
    <p><button {...opener} type="button" autoFocus={autoFocus}>Nf3</button></p>
    <p {...shown}>{approachPopover.inWords}</p>
  </>;
};

describe('words shown on approach', () => {
  test('should show once the mouse has rested on their button', async () => {
    heldClock.hold();
    render(<Explained/>);

    await approachPopover.mouseRests();
    await approachPopover.untilItWouldHaveShown();

    expect(approachPopover.words()).toBeVisible();
  });

  test('should hide once the mouse leaves their button', async () => {
    heldClock.hold();
    render(<Explained/>);
    await approachPopover.mouseRests();
    await approachPopover.untilItWouldHaveShown();
    expect(approachPopover.words()).toBeVisible();

    await approachPopover.mouseLeaves();

    expect(approachPopover.words()).not.toBeVisible();
  });

  test('should show at once when the keyboard reaches their button', async () => {
    render(<Explained/>);

    await approachPopover.pressesTab();

    expect(approachPopover.words()).toBeVisible();
  });

  test('should show at once when their button arrives with the focus', () => {
    render(<Explained autoFocus/>);

    expect(approachPopover.words()).toBeVisible();
  });

  test('should show again at once when their button, still focused, is pressed after the mouse has left it', async () => {
    heldClock.hold();
    render(<Explained autoFocus/>);
    await approachPopover.mouseCrosses();
    expect(approachPopover.words()).not.toBeVisible();

    await approachPopover.presses();

    expect(approachPopover.words()).toBeVisible();
  });

  test('should hide once the keyboard moves on from their button', async () => {
    render(<Explained/>);
    await approachPopover.pressesTab();
    expect(approachPopover.words()).toBeVisible();

    await approachPopover.pressesTab();

    expect(approachPopover.words()).not.toBeVisible();
  });

  test('should stay hidden when the mouse leaves before it has rested', async () => {
    heldClock.hold();
    render(<Explained/>);

    await approachPopover.mouseCrosses();
    await approachPopover.untilItWouldHaveShown();

    expect(approachPopover.words()).not.toBeVisible();
  });

  test('should go quietly when their button goes before they show', async () => {
    heldClock.hold();
    const {unmount} = render(<Explained/>);
    await approachPopover.mouseRests();

    unmount();
    await approachPopover.untilItWouldHaveShown();

    expect(approachPopover.words()).not.toBeInTheDocument();
  });
});
