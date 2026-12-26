import {FC, useReducer, useState} from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {usePopoverClosing} from '../usePopoverClosing';

type Named = {readonly name: string};

const counted = (times: number): number => times + 1;

const Popover: FC<Named & {readonly closes?: () => void}> = ({name, closes}) => {
  const closesOnBackAndForwardAndPastAPhone = usePopoverClosing({pastAPhone: true, leavesBehind: closes});
  return <>
    <button type="button" popoverTarget={name}>Open the {name}</button>
    <section id={name} popover="manual" aria-label={name} onBeforeToggle={closesOnBackAndForwardAndPastAPhone}>
      Said in the {name}
    </section>
  </>;
};

export const ClosingPopovers: FC = () => {
  const [takenOutClosings, takenOutClosed] = useReducer(counted, 0);
  const [isThere, takesOut] = useState(true);
  return <>
    {isThere && <Popover name="popover taken out" closes={takenOutClosed}/>}
    <Popover name="popover kept"/>
    <button type="button" onClick={() => takesOut(false)}>Take the popover out</button>
    <output aria-label="closings of the popover taken out">{takenOutClosings}</output>
  </>;
};

export const closingPopovers = {
  bothOpen: async (): Promise<void> => {
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover taken out'}));
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover kept'}));
  },
  oneTakenOut: (): Promise<void> => userEvent.click(screen.getByRole('button', {name: 'Take the popover out'})),
  closingsOfTheOneTakenOut: (): HTMLElement =>
    screen.getByRole('status', {name: 'closings of the popover taken out'}),
  theOneKeptIsOpen: (): boolean =>
    screen.getByText('Said in the popover kept').matches(':popover-open')
};
