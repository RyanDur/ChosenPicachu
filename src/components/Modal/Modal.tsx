import {ComponentProps, FC, MouseEvent} from 'react';
import {not} from '@ryandur/sand';

const lightDismissMissing = (): boolean => not('closedBy' in HTMLDialogElement.prototype);

// Safari has no closedby yet, so there a click on the veil closes the dialog by hand
const closesOnTheVeil = (event: MouseEvent<HTMLDialogElement>) => {
  const box = event.currentTarget.getBoundingClientRect();
  const onTheVeil = event.clientX < box.left || event.clientX > box.right
    || event.clientY < box.top || event.clientY > box.bottom;
  if (lightDismissMissing() && event.target === event.currentTarget && onTheVeil) {
    event.currentTarget.close();
  }
};

type DialogProps = ComponentProps<'dialog'>;

type ModalProps = Omit<DialogProps, 'ref' | 'onClick' | 'closedby' | 'open'>
  & Required<Pick<DialogProps, 'id' | 'aria-labelledby'>>;

// A dialog removed while open gives no focus back to the button that opened it unless it closes first
const closesInPlaceWhenRemoved = (dialog: HTMLDialogElement) => () => dialog.close();

export const Modal: FC<ModalProps> = attributes =>
  <dialog {...attributes} ref={closesInPlaceWhenRemoved} closedby="any" onClick={closesOnTheVeil}/>;
