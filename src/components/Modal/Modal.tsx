import {ComponentProps, FC} from 'react';

type DialogProps = ComponentProps<'dialog'>;

type ModalProps = Omit<DialogProps, 'ref' | 'closedby'> & Required<Pick<DialogProps, 'id' | 'aria-labelledby'>>;

// A dialog removed while open gives no focus back to the button that opened it unless it closes first
const closesInPlaceWhenRemoved = (dialog: HTMLDialogElement) => () => dialog.close();

export const Modal: FC<ModalProps> = attributes =>
  <dialog {...attributes} ref={closesInPlaceWhenRemoved} closedby="any"/>;
