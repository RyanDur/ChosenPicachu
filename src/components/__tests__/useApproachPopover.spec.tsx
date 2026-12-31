import {render} from '@testing-library/react';
import {FC} from 'react';
import {useApproachPopover} from '@components';
import {TestApp} from '@__test_support/TestApp';
import {readerTime} from '@page/pageTime/__test_support';
import {stillTime} from '@page/pageTime/stillTime';
import {approachPopover} from '../__test_support/approachPopover';

const mouseRestMilliseconds = 120;

const Explained: FC<{autoFocus?: boolean}> = ({autoFocus}) => {
  const {opener, shown} = useApproachPopover();
  return <>
    <p><button {...opener} type="button" autoFocus={autoFocus}>Nf3</button></p>
    <p {...shown}>{approachPopover.inWords}</p>
  </>;
};

describe('words shown on approach', () => {
  test('should show once the mouse has rested on their button', async () => {
    const steppedTime = readerTime.stepped();
    render(<TestApp time={steppedTime.time}><Explained/></TestApp>);

    await approachPopover.mouseRests();
    await steppedTime.passes(mouseRestMilliseconds);

    expect(approachPopover.words()).toBeVisible();
  });

  test('should wait for the mouse to rest before they show', async () => {
    render(<TestApp time={stillTime}><Explained/></TestApp>);

    await approachPopover.mouseRests();

    expect(approachPopover.words()).not.toBeVisible();
  });

  test('should hide once the mouse leaves their button', async () => {
    const steppedTime = readerTime.stepped();
    render(<TestApp time={steppedTime.time}><Explained/></TestApp>);
    await approachPopover.mouseRests();
    await steppedTime.passes(mouseRestMilliseconds);
    expect(approachPopover.words()).toBeVisible();

    await approachPopover.mouseLeaves();

    expect(approachPopover.words()).not.toBeVisible();
  });

  test('should show at once when the keyboard reaches their button', async () => {
    render(<TestApp><Explained/></TestApp>);

    await approachPopover.reachedByKeyboard();

    expect(approachPopover.words()).toBeVisible();
  });

  test('should show at once when their button arrives with the focus', () => {
    render(<TestApp><Explained autoFocus/></TestApp>);

    expect(approachPopover.words()).toBeVisible();
  });

  test('should show again at once when their button, still focused, is pressed after the mouse has left it', async () => {
    render(<TestApp><Explained autoFocus/></TestApp>);
    await approachPopover.mouseCrosses();
    expect(approachPopover.words()).not.toBeVisible();

    await approachPopover.presses();

    expect(approachPopover.words()).toBeVisible();
  });

  test('should hide once the keyboard moves on from their button', async () => {
    render(<TestApp><Explained/></TestApp>);
    await approachPopover.reachedByKeyboard();
    expect(approachPopover.words()).toBeVisible();

    await approachPopover.pressesTab();

    expect(approachPopover.words()).not.toBeVisible();
  });

  test('should stay hidden when the mouse leaves before it has rested', async () => {
    const steppedTime = readerTime.stepped();
    render(<TestApp time={steppedTime.time}><Explained/></TestApp>);

    await approachPopover.mouseCrosses();
    await steppedTime.passes(mouseRestMilliseconds);

    expect(approachPopover.words()).not.toBeVisible();
  });

  test('should go quietly when their button goes before they show', async () => {
    const steppedTime = readerTime.stepped();
    const {unmount} = render(<TestApp time={steppedTime.time}><Explained/></TestApp>);
    await approachPopover.mouseRests();

    unmount();
    await steppedTime.passes(mouseRestMilliseconds);

    expect(approachPopover.words()).not.toBeInTheDocument();
  });
});
