import {useEffect, useEffectEvent, useReducer} from 'react';
import {NavigationType, useLocation, useNavigation, useNavigationType} from 'react-router';
import {maybe, Maybe, not} from '@ryandur/sand';
import {useSettledCheck} from '@navigation/settledCheck';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {Game, ReplayPoint} from '@components/chess';
import {chessPlaces} from '../../chessAddress';
import {Visit, visits} from './visits';

type ShownMove = {
  readonly at: number;
  readonly replayPoint?: ReplayPoint;
  readonly whenJustReplayed: (said: string) => Maybe<string>;
  readonly goTo: MoveJump;
  readonly slideTo: MoveJump;
  readonly playing: boolean;
  readonly playOrStop: () => void;
  readonly slid: () => void;
};

export type MoveJump = (move: number) => void;

const millisecondsUntilStill = 200;

const replacing = {replace: true};

export const useShownMove = ({moves, lastHappening}: Game, ended: boolean): ShownMove => {
  const {'games-move': asked, keep, without} = useDecodedSearchParams(chessPlaces.moveParam);
  const location = useLocation();
  const {key} = location;
  const settledAt = useSettledCheck();
  const cameBy = useNavigationType();
  const idle = useNavigation().state === 'idle';
  const last = moves.length;
  const isAMove = (move: number): boolean => move >= 0 && move <= last;
  const visitFrom = (): Visit => ({
    key,
    asked,
    replayPoint: maybe(asked).mBind(move => maybe(ended && isAMove(move) ? move : undefined))
      .map(upTo => ({upTo, steppedForward: false, saidByTheSlider: false, during: lastHappening}))
      .orElse(undefined)
  });
  const [visit, dispatch] = useReducer(visits.reduce, undefined, visitFrom);
  const keepsTheMove = cameBy === NavigationType.Replace
    || (cameBy === NavigationType.Push && asked === visit.asked);
  if (visit.key !== key) {
    dispatch(keepsTheMove ? visits.readdressed({key, asked}) : visits.visited({visit: visitFrom()}));
  }
  const {replayPoint} = visit;
  const at = visits.moveShown(visit, moves);
  const addressed = at === last ? undefined : at;
  const unwritten = ended && asked !== addressed;
  const millisecondsUntilTheNextMove = visits.millisecondsUntilTheNextMove(visit, moves).orElse(undefined);
  const playing = maybe(millisecondsUntilTheNextMove).map(() => true).orElse(false);

  const playOn = useEffectEvent(() => dispatch(visits.playedOn({moves, during: lastHappening})));

  useEffect(() => {
    const next = maybe(idle ? millisecondsUntilTheNextMove : undefined)
      .map(milliseconds => setTimeout(() => playOn(), milliseconds))
      .orElse(undefined);
    return () => clearTimeout(next);
  }, [at, millisecondsUntilTheNextMove, idle]);

  const writeTheMove = useEffectEvent(() => {
    if (not(settledAt(location))) return;
    maybe(addressed).either(
      move => keep({'games-move': move}, replacing),
      () => without(chessPlaces.moveNames, replacing)
    );
  });

  useEffect(() => {
    const still = unwritten && idle ? setTimeout(() => writeTheMove(), millisecondsUntilStill) : undefined;
    return () => clearTimeout(still);
  }, [at, unwritten, idle, key]);

  const playersGoTo = (move: number, saidByTheSlider: boolean): void => {
    if (not(ended && isAMove(move))) return;
    if (move !== at) dispatch(visits.wentTo({upTo: move, saidByTheSlider, moves, during: lastHappening}));
    else if (playing) dispatch(visits.stopped({moves, during: lastHappening}));
  };

  return {
    at,
    replayPoint,
    whenJustReplayed: said => maybe(replayPoint)
      .mBind(point => maybe(point.during === lastHappening ? point : undefined))
      .map(({saidByTheSlider}) => saidByTheSlider || playing ? '' : said),
    goTo: move => playersGoTo(move, false),
    slideTo: move => playersGoTo(move, true),
    playing,
    playOrStop: () => dispatch((playing ? visits.stopped : visits.started)({moves, during: lastHappening})),
    slid: () => dispatch(visits.slid())
  };
};
