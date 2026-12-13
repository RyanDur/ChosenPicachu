import {maybe, Maybe} from '@ryandur/sand';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {ResizableTable} from './resizable-table';

const mouse = 1;

export const handleHeld = async (column: string): Promise<{
  readonly table: Maybe<HTMLTableElement>;
  readonly pointerId: number;
  readonly lose: () => void;
}> => {
  render(<ResizableTable/>);
  const handle = screen.getByRole('button', {name: new RegExp(`^resize ${column}`)});
  await userEvent.pointer({keys: '[MouseLeft>]', target: handle});
  return {table: maybe(handle.closest('table')), pointerId: mouse, lose: () => handle.releasePointerCapture(mouse)};
};
