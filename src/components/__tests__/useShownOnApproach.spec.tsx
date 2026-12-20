import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {FC} from 'react';
import {useShownOnApproach} from '@components';
import {heldClock} from '@__test_support/heldClock';

const longerThanTheMouseMustRest = 200;

const Explained: FC = () => {
  const {opener, shown} = useShownOnApproach();
  return <p>
    <button {...opener} type="button">Nf3</button>
    <span {...shown}>Knight to King’s Bishop three</span>
  </p>;
};

const untilItWouldHaveShown = (): Promise<void> => heldClock.moves(longerThanTheMouseMustRest);

const mouseCrossesTheButton = async (): Promise<void> => {
  await userEvent.hover(screen.getByRole('button'));
  await userEvent.unhover(screen.getByRole('button'));
};

describe('words shown on approach', () => {
  test('should show once the mouse has rested on their button', async () => {
    heldClock.hold();
    render(<Explained/>);

    await userEvent.hover(screen.getByRole('button'));
    await untilItWouldHaveShown();

    expect(screen.getByText('Knight to King’s Bishop three')).toBeVisible();
  });

  test('should stay hidden when the mouse leaves before it has rested', async () => {
    heldClock.hold();
    render(<Explained/>);

    await mouseCrossesTheButton();
    await untilItWouldHaveShown();

    expect(screen.getByText('Knight to King’s Bishop three')).not.toBeVisible();
  });

  test('should go quietly when their button goes before they show', async () => {
    heldClock.hold();
    const {unmount} = render(<Explained/>);
    await userEvent.hover(screen.getByRole('button'));

    unmount();
    await untilItWouldHaveShown();

    expect(screen.queryByText('Knight to King’s Bishop three')).not.toBeInTheDocument();
  });
});
