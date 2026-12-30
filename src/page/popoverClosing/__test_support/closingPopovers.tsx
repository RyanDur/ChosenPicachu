import {FC, ReactNode, useReducer, useState} from 'react';
import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {usePopoverClosing} from '../usePopoverClosing';

type Named = {readonly name: string};

const counted = (times: number): number => times + 1;

type Opening = Named & {readonly closes?: () => void; readonly refusesToOpen?: boolean; readonly holds?: ReactNode};

const Popover: FC<Opening> = ({name, closes, refusesToOpen = false, holds}) => {
  const closing = usePopoverClosing({closesPastPhone: true, leavesBehind: closes});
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

const RemovableElementPopover: FC = () => {
  const [closings, closed] = useReducer(counted, 0);
  const [elementIsThere, takesTheElementOut] = useState(true);
  const closing = usePopoverClosing({leavesBehind: closed});
  return <>
    <button type="button" popoverTarget="popover without its element">Open the popover without its element</button>
    {elementIsThere && <section id="popover without its element" ref={closing.ref} popover="manual"
      onBeforeToggle={closing.onBeforeToggle}>Said until its element goes</section>}
    <button type="button" onClick={() => takesTheElementOut(false)}>Take the element out</button>
    <output aria-label="closings of the popover without its element">{closings}</output>
    <output aria-label="the popover without its element">{closing.isLeaving ? 'leaving' : 'settled'}</output>
  </>;
};

export const ClosingPopovers: FC = () => {
  const [refusedClosings, refusedClosed] = useReducer(counted, 0);
  const [isThere, takesOut] = useState(true);
  return <>
    {isThere && <Popover name="popover taken out"/>}
    <Popover name="popover kept" holds={<Popover name="popover inside"/>}/>
    <Popover name="popover refused" closes={refusedClosed} refusesToOpen/>
    <RemovableElementPopover/>
    <button type="button" onClick={() => takesOut(false)}>Take the popover out</button>
    <output aria-label="closings of the popover refused">{refusedClosings}</output>
  </>;
};

export const closingPopovers = {
  bothOpen: async (): Promise<void> => {
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover taken out'}));
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover kept'}));
  },
  oneToTakeOutOpens: (): Promise<void> =>
    userEvent.click(screen.getByRole('button', {name: 'Open the popover taken out'})),
  opensThenLosesItsElement: async (): Promise<void> => {
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover without its element'}));
    await userEvent.click(screen.getByRole('button', {name: 'Take the element out'}));
  },
  closingsOfTheOneWithoutItsElement: (): HTMLElement =>
    screen.getByRole('status', {name: 'closings of the popover without its element'}),
  elementlessStatus: (): HTMLElement => screen.getByRole('status', {name: 'the popover without its element'}),
  oneTakenOut: (): Promise<void> => userEvent.click(screen.getByRole('button', {name: 'Take the popover out'})),
  insideOpensAndCloses: async (): Promise<void> => {
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover inside'}));
    await userEvent.click(screen.getByRole('button', {name: 'Open the popover inside'}));
  },
  refusedOpens: (): Promise<void> => userEvent.click(screen.getByRole('button', {name: 'Open the popover refused'})),
  closingsOfTheOneRefused: (): HTMLElement => screen.getByRole('status', {name: 'closings of the popover refused'}),
  isKeptPopoverOpen: (): boolean =>
    screen.getByText('Said in the popover kept').matches(':popover-open')
};
