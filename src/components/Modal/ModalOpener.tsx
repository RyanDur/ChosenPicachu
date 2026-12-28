import {ComponentProps, FC, MouseEvent} from 'react';

type ModalOpenerProps = Omit<ComponentProps<'button'>, 'type' | 'command'>;

export const ModalOpener: FC<ModalOpenerProps> = ({onClick, ...attributes}) => {
  // Safari gives a button no focus when a mouse presses it, so the dialog would have nowhere to give the focus back to
  const takesTheFocus = (event: MouseEvent<HTMLButtonElement>): void => {
    event.currentTarget.focus({preventScroll: true});
    onClick?.(event);
  };
  return <button {...attributes} type="button" command="show-modal" onClick={takesTheFocus}/>;
};
