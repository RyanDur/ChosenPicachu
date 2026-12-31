import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {createElement, ReactNode} from 'react';
import {onTestFinished} from 'vitest';
import {Paths} from '@navigation';
import {freshBrowser} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {playersTime} from '../../../__test_support/playersTime';
import {keptGames, KeptGame} from '../../../keptGames';
import {playMilliseconds} from './playMilliseconds';
import {stepPauseWaitMilliseconds} from './stepPauseWaitMilliseconds';

type PlayThrough = 'Play it through from here' | 'Play it through from the start' | 'Stop';

type Arrow = 'To the start of the game' | 'Back one move' | 'Forward one move' | 'To the end of the game';

type OpenedReplay = {
  readonly reloads: () => void;
  readonly passes: (milliseconds: number) => Promise<void>;
  readonly waitStarts: (milliseconds: number) => Promise<void>;
  readonly firstMovePlays: () => Promise<void>;
  readonly holdsStepsStillDuringPressOf: (words: string) => void;
};

const addressNow = (): string | null => screen.getByLabelText('url search').textContent;

const fourMoves: KeptGame = {
  type: 'local', id: 'aFinishedGame',
  lastPlayed: 1,
  moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}, {from: 'g1', to: 'f3'}, {from: 'b8', to: 'c6'}],
  ending: {type: 'resigned', side: 'white'}
};

// a press moves the router at once and React draws it later, so the steps become still in between
const duringPressOf = (words: string, drawnPage: HTMLElement, happens: () => void): void => {
  const pressed = ({target}: MouseEvent): void => {
    if (target instanceof Element && target.textContent === words) happens();
  };
  drawnPage.addEventListener('click', pressed);
};

const opens = (
  address: string, kept: KeptGame, browser = freshBrowser(), ...rooms: readonly ReactNode[]
): OpenedReplay => {
  const page = browser.tab();
  keptGames.writeTo(page, kept);
  const {time, passes, passesWithinPress, waitStarts} = playersTime.stepped();
  const drawnPage = document.createElement('div');
  document.body.append(drawnPage);
  onTestFinished(() => drawnPage.remove());
  const opensAt = (at: string) =>
    render(createElement(TestApp, {at, cameFrom: Paths.home, page, time}, ...rooms), {baseElement: drawnPage});
  const {unmount} = opensAt(`${Paths.games}?games-board=${kept.id}${address}`);
  return {
    reloads: () => {
      const at = `${Paths.games}${addressNow()}`;
      unmount();
      opensAt(at);
    },
    passes,
    waitStarts,
    firstMovePlays: async () => {
      await passes(playMilliseconds.untilFirstMove);
      await waitStarts(playMilliseconds.betweenMoves);
    },
    holdsStepsStillDuringPressOf: words =>
      duringPressOf(words, drawnPage, () => passesWithinPress(stepPauseWaitMilliseconds))
  };
};

const opensFinished = (address = '', browser = freshBrowser()): OpenedReplay => opens(address, fourMoves, browser);

const opensFinishedAmong = (address: string, ...rooms: readonly ReactNode[]): OpenedReplay =>
  opens(address, fourMoves, freshBrowser(), ...rooms);

const opensUnfinished = (address = ''): OpenedReplay => opens(address, {...fourMoves, ending: undefined});

const knightsOutAndBack: KeptGame['moves'] =
  [{from: 'g1', to: 'f3'}, {from: 'g8', to: 'f6'}, {from: 'f3', to: 'g1'}, {from: 'f6', to: 'g8'}];

const opensBeforeFifthRepetition = (address = ''): void => {
  const fivefoldMoves = [...knightsOutAndBack, ...knightsOutAndBack, ...knightsOutAndBack, ...knightsOutAndBack];
  opens(address, {type: 'local', id: 'nearlyDrawn', lastPlayed: 1, moves: fivefoldMoves.slice(0, -1)});
};

const opensEndedBeforeAnyMove = (): OpenedReplay => opens('', {...fourMoves, moves: [], ending: {type: 'drawn'}});

const card = async (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Moves'});

const heading = async (): Promise<string | null> =>
  within(await card()).getByRole('heading', {level: 3}).textContent;

const arrow = async (name: Arrow): Promise<HTMLElement> => within(await card()).getByRole('button', {name});

const presses = async (name: Arrow): Promise<void> => userEvent.click(await arrow(name));

const pressesMove = async (name: string): Promise<void> =>
  userEvent.click(within(await card()).getByRole('button', {name}));

const playThrough = async (name: PlayThrough): Promise<HTMLElement> =>
  within(await card()).findByRole('button', {name});

const playThroughIfAny = async (): Promise<HTMLElement | null> =>
  within(await card()).queryByRole('button', {name: /^Play it through|^Stop$/});

const pressesPlayThrough = async (name: PlayThrough): Promise<void> => userEvent.click(await playThrough(name));

const marked = async (): Promise<(string | null)[]> =>
  within(await card()).getAllByRole('button', {current: 'step'}).map(move => move.textContent);

const says = async (words: string): Promise<HTMLElement> => within(await card()).findByText(words);

const slider = async (): Promise<HTMLElement> => within(await card()).findByRole('slider', {name: 'Move shown'});

const controlsIfAny = (): HTMLElement | null => screen.queryByRole('group', {name: 'Go back through the game'});

const replacesAddressInPlace = async (): Promise<void> =>
  userEvent.click(screen.getByRole('button', {name: 'replace the address'}));

const followsLinkToFirstMove = async (): Promise<void> =>
  userEvent.click(screen.getByRole('link', {name: 'after the first move'}));

const followsLinkToBoard = async (): Promise<void> =>
  userEvent.click(screen.getByRole('link', {name: 'to the board'}));

export const chessReplay = {
  opensFinished, opensFinishedAmong, opensUnfinished, opensEndedBeforeAnyMove, opensBeforeFifthRepetition,
  replacesAddressInPlace, followsLinkToFirstMove, followsLinkToBoard,
  heading, arrow, presses, pressesMove, playThrough, playThroughIfAny, pressesPlayThrough, marked, says, slider,
  controlsIfAny, address: addressNow
};
