import {FC, ReactNode, useReducer, useState} from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {usePopoverClosing} from '../usePopoverClosing';

type Named = {readonly name: string};

const counted = (times: number): number => times + 1;

type Opening = Named & {readonly closes?: () => void; readonly refusesToOpen?: boolean; readonly holds?: ReactNode};

const Popover: FC<Opening> = ({name, closes, refusesToOpen = false, holds}) => {
  const closing = usePopoverClosing({pastAPhone: true, leavesBehind: closes});
  return <>
    <button type="button" popoverTarget={name}>Open the {name}</button>
    <section id={name} ref={closing.ref} popover="manual" aria-label={name} onBeforeToggle={event => {
      if (refusesToOpen && event.newState === 'open') event.preventDefault();
      closing.onBeforeToggle(event);
    }}>
      Said in the {name}
      {holds}
    </section>
  </>;
};

export const ClosingPopovers: FC = () => {
  const [takenOutClosings, takenOutClosed] = useReducer(counted, 0);
  const [refusedClosings, refusedClosed] = useReducer(counted, 0);
  const [isThere, takesOut] = useState(true);
  return <>
    {isThere && <Popover name="popover taken out" closes={takenOutClosed}/>}
    <Popover name="popover kept" holds={<Popover name="popover inside"/>}/>
    <Popover name="popover refused" closes={refusedClosed} refusesToOpen/>
    <button type="button" onClick={() => takesOut(false)}>Take the popover out</button>
    <output aria-label="closings of the popover taken out">{takenOutClosings}</output>
    <output aria-label="closings of the popover refused">{refusedClosings}</output>
  </>;
};

export const closingPopovers = {
  bothOpen: async (): Promise<void> => {
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover taken out'}));
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover kept'}));
  },
  oneTakenOut: (): Promise<void> => userEvent.click(screen.getByRole('button', {name: 'Take the popover out'})),
  insideOpensAndCloses: async (): Promise<void> => {
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover inside'}));
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover inside'}));
  },
  refusedOpens: (): Promise<void> => userEvent.click(screen.getByRole('button', {name: 'Open the popover refused'})),
  closingsOfTheOneRefused: (): HTMLElement => screen.getByRole('status', {name: 'closings of the popover refused'}),
  closingsOfTheOneTakenOut: (): HTMLElement =>
    screen.getByRole('status', {name: 'closings of the popover taken out'}),
  theOneKeptIsOpen: (): boolean =>
    screen.getByText('Said in the popover kept').matches(':popover-open')
};
