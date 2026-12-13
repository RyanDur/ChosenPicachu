import {screen, within} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';

const found = (): Promise<HTMLElement> => screen.findByRole('group', {name: 'The board'});

const squareNames = async (): Promise<string[]> =>
  within(await found()).getAllByRole('button').map(square => computeAccessibleName(square));

const square = async (name: string): Promise<HTMLElement> =>
  within(await found()).getByRole('button', {name: new RegExp(`^${name},`)});

const holdsFocus = async (): Promise<boolean> => (await found()).contains(document.activeElement);

export const chessBoard = {found, squareNames, square, holdsFocus};
