import {render} from '@testing-library/react';
import {FC} from 'react';
import {useShownOnApproach} from '../useShownOnApproach';
import {heldClock} from '@__test_support/heldClock';
import {moveToHear} from '../__test_support/moveToHear';

const Explained: FC = () => {
  const {opener, shown} = useShownOnApproach();
  return <p>
    <button {...opener} type="button">Nf3</button>
    <span {...shown}>{moveToHear.inWords}</span>
  </p>;
};

describe('words shown on approach', () => {
  test('should show once the mouse has rested on their button', async () => {
    heldClock.hold();
    render(<Explained/>);

    await moveToHear.mouseRests();
    await moveToHear.untilItWouldHaveShown();

    expect(moveToHear.words()).toBeVisible();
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
