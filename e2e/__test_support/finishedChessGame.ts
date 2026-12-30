import type {Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {siteFrame} from './siteFrame';

type Move = {readonly from: string; readonly to: string};

const move = (from: string, to: string): Move => ({from, to});

const rooksOutAndBack = [move('a1', 'a2'), move('a8', 'a7'), move('a2', 'a1'), move('a7', 'a8')];

const pawnsForward = (files: string, white: readonly [number, number], black: readonly [number, number]): Move[][] =>
  files.split('').map(file => [
    move(`${file}${white[0]}`, `${file}${white[1]}`),
    move(`${file}${black[0]}`, `${file}${black[1]}`)
  ]);

const twelveMoves = [
  move('e2', 'e4'), move('e7', 'e5'), move('g1', 'f3'), move('b8', 'c6'), move('f1', 'b5'), move('a7', 'a6'),
  move('b5', 'a4'), move('g8', 'f6'), move('e1', 'g1'), move('f8', 'e7'), move('f1', 'e1'), move('b7', 'b5')
];

const longMoves = [
  ...pawnsForward('a', [2, 4], [7, 5]),
  ...pawnsForward('bcdefgh', [2, 3], [7, 6]),
  ...pawnsForward('bcdefgh', [3, 4], [6, 5])
].flatMap(pawns => [...pawns, ...rooksOutAndBack, ...rooksOutAndBack]);

const opens = async (page: Page, moves: readonly Move[], at?: number): Promise<void> => {
  await page.addInitScript(
    game => localStorage.setItem('chess-game:finished', game),
    JSON.stringify({lastPlayed: 1, moves, ending: {type: 'resigned', side: 'white'}})
  );
  await page.goto(`games/?games-board=finished${maybe(at).map(shown => `&games-move=${shown}`).orElse('')}`);
  await siteFrame(page).hydrated();
};

export const finishedChessGame = {
  opens: (page: Page, at?: number): Promise<void> => opens(page, twelveMoves, at),
  opensLongGame: (page: Page, at?: number): Promise<void> => opens(page, longMoves, at)
};
