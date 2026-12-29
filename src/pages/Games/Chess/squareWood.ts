import {Shade, Square, squares} from '@components/chess';

const shadeLook: Readonly<Record<Shade, string>> = {light: 'light-wood', dark: 'dark-wood'};

export const squareWood = {on: (square: Square): string => shadeLook[squares.shadeOf(square)]};
