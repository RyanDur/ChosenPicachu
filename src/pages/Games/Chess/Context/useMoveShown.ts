import {useEffect, useEffectEvent, useState} from 'react';
import {NavigationType, useLocation, useNavigation, useNavigationType} from 'react-router';
import {maybe, Maybe, not} from '@ryandur/sand';
import {useSettledAt} from '@navigation/settled';
import {useDecodedSearchParams} from '@navigation/search-params';
import {Game, GoneBack} from '../model';
import {chessPlaces} from '../chessPlaces';

type Step = GoneBack & {
  readonly saidByTheMarker: boolean;
  readonly during: Game['lastHappening'];
};

type Visit = {readonly key: string; readonly asked?: number; readonly step?: Step};

type MoveShown = {
  readonly at: number;
  readonly goneBack?: GoneBack;
  readonly whenJustGoneTo: (said: string) => Maybe<string>;
  readonly goTo: GoTo;
  readonly slideTo: GoTo;
};

export type GoTo = (move: number) => void;

const millisecondsUntilStill = 200;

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
    step: maybe(asked).mBind(move => maybe(ended && isAMove(move) ? move : undefined))
      .map((upTo): Step => ({upTo, steppedForward: false, saidByTheMarker: false, during: lastHappening}))
      .orElse(undefined)
  });
  const [visit, setVisit] = useState(visitFrom);
  const keepsTheStep = cameBy === NavigationType.Replace
    || (cameBy === NavigationType.Push && asked === visit.asked);
  if (visit.key !== key) setVisit(keepsTheStep ? {...visit, key, asked} : visitFrom());
  const {step} = visit;
  const at = maybe(step).map(({upTo}) => upTo).orElse(last);
  const addressed = at === last ? undefined : at;
  const unwritten = ended && asked !== addressed;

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

  const stepTo = (upTo: number, saidByTheMarker: boolean): void => {
    if (not(ended && isAMove(upTo)) || upTo === at) return;
    setVisit({key, asked, step: {upTo, steppedForward: upTo === at + 1, saidByTheMarker, during: lastHappening}});
  };

  return {
    at,
    goneBack: step,
    whenJustGoneTo: said => maybe(step).mBind(gone => maybe(gone.during === lastHappening ? gone : undefined))
      .map(({saidByTheMarker}) => saidByTheMarker ? '' : said),
    goTo: move => stepTo(move, false),
    slideTo: move => stepTo(move, true)
  };
};
