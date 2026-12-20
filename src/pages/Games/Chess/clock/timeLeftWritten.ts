import {counted} from './counted';

const twoFigures = (count: number): string => String(count).padStart(2, '0');

const ofTheGame = (milliseconds: number): string => {
  const seconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = twoFigures(Math.floor(seconds % 3600 / 60));
  return [...(hours > 0 ? [hours] : []), minutes, twoFigures(seconds % 60)].join(':');
};

const forAMove = (days: number): string => counted(days, 'days');

export const timeLeftWritten = {ofTheGame, forAMove};
