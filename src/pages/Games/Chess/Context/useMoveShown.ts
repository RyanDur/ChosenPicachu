import {useEffect, useEffectEvent, useState} from 'react';
import {NavigationType, useLocation, useNavigation, useNavigationType} from 'react-router';
import {maybe, Maybe, not} from '@ryandur/sand';
import {useSettledAt} from '@navigation/settled';
import {useDecodedSearchParams} from '@navigation/search-params';
import {Game, GoneBack} from '../model';
import {chessPlaces} from '../chessPlaces';

type PlayingThrough = {readonly moves: Game['moves']; readonly nextIn: number};

type MoveGoneTo = GoneBack & {
  readonly saidByTheSlider: boolean;
  readonly during: Game['lastHappening'];
  readonly playingThrough?: PlayingThrough;
};

type Visit = {readonly key: string; readonly asked?: number; readonly goneTo?: MoveGoneTo};

type MoveShown = {
  readonly at: number;
  readonly goneBack?: GoneBack;
  readonly whenJustGoneTo: (said: string) => Maybe<string>;
  readonly goTo: GoTo;
  readonly slideTo: GoTo;
  readonly playing: boolean;
  readonly playOrStop: () => void;
};

export type GoTo = (move: number) => void;

const millisecondsUntilStill = 200;

const millisecondsUntilTheFirstMove = 500;

const millisecondsUntilTheNextMove = 700;

const replacing = {replace: true};

export const useMoveShown = ({moves, lastHappening}: Game, ended: boolean): MoveShown => {
  const {'games-move': asked, keep, without} = useDecodedSearchParams(chessPlaces.moveParam);
  const location = useLocation();
  const {key} = location;
  const settledAt = useSettledAt();
  const cameBy = useNavigationType();
  const idle = useNavigation().state === 'idle';
  const last = moves.length;
  const isAMove = (move: number): boolean => move >= 0 && move <= last;
  const visitFrom = (): Visit => ({
    key,
    asked,
    goneTo: maybe(asked).mBind(move => maybe(ended && isAMove(move) ? move : undefined))
      .map((upTo): MoveGoneTo => ({upTo, steppedForward: false, saidByTheSlider: false, during: lastHappening}))
      .orElse(undefined)
  });
  const [visit, setVisit] = useState(visitFrom);
  const keepsTheMove = cameBy === NavigationType.Replace
    || (cameBy === NavigationType.Push && asked === visit.asked);
  if (visit.key !== key) setVisit(keepsTheMove ? {...visit, key, asked} : visitFrom());
  const {goneTo} = visit;
  const at = maybe(goneTo).map(({upTo}) => upTo).orElse(last);
  const addressed = at === last ? undefined : at;
  const unwritten = ended && asked !== addressed;
  const nextIn = maybe(goneTo).mBind(({playingThrough}) => maybe(playingThrough))
    .mBind(through => maybe(through.moves === moves ? through.nextIn : undefined))
    .orElse(undefined);
  const playing = maybe(nextIn).map(() => true).orElse(false);

  const showMove = (upTo: number, gone: Partial<MoveGoneTo>): void => setVisit({key, asked, goneTo: {
    upTo, steppedForward: upTo === at + 1, saidByTheSlider: false, during: lastHappening, ...gone
  }});
  const stop = (): void => showMove(at, {
    steppedForward: maybe(goneTo).map(({steppedForward}) => steppedForward).orElse(false)
  });
  const start = (): void => showMove(at === last ? 0 : at, {
    playingThrough: {moves, nextIn: millisecondsUntilTheFirstMove}
  });

  const playOn = useEffectEvent(() => {
    if (at === last) stop();
    else showMove(at + 1, {playingThrough: {moves, nextIn: millisecondsUntilTheNextMove}});
  });

  useEffect(() => {
    const next = maybe(idle ? nextIn : undefined).map(soon => setTimeout(() => playOn(), soon)).orElse(undefined);
    return () => clearTimeout(next);
  }, [at, nextIn, idle]);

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
    if (move !== at) showMove(move, {saidByTheSlider});
    else if (playing) stop();
  };

  return {
    at,
    goneBack: goneTo,
    whenJustGoneTo: said => maybe(goneTo).mBind(gone => maybe(gone.during === lastHappening ? gone : undefined))
      .map(({saidByTheSlider}) => saidByTheSlider || playing ? '' : said),
    goTo: move => playersGoTo(move, false),
    slideTo: move => playersGoTo(move, true),
    playing,
    playOrStop: () => playing ? stop() : start()
  };
};
