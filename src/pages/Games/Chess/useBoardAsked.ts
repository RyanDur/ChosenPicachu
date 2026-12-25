import {useReducer} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {ids} from '@components';
import {actions, reducers} from '@components/store';
import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';

type Sitting = {readonly visit: string; readonly newGameId: string};

type BoardAsked = {readonly asked: string; readonly id: string};

type SatDown = {readonly type: 'satDown'; readonly visit: string; readonly newGameId: string};
type StayedSeated = {readonly type: 'stayedSeated'; readonly visit: string};
type SittingChange = SatDown | StayedSeated;

const change = actions.creatorsOf<SittingChange>();
const satDown = (visit: string): SatDown => change('satDown')({visit, newGameId: ids.fresh()});
const stayedSeated = change('stayedSeated');

const reduce = reducers.from<Sitting, SittingChange>({
  satDown: (_, {visit, newGameId}): Sitting => ({visit, newGameId}),
  stayedSeated: (sitting, {visit}): Sitting => ({...sitting, visit})
});

const sittingDownAt = (visit: string): Sitting => ({visit, newGameId: ids.fresh()});

export const useBoardAsked = (): BoardAsked => {
  const {'games-board': asked = ''} = useDecodedSearchParams(chessPlaces.boardParam);
  const {key: visit, hash} = useLocation();
  const writtenInPlace = useNavigationType() === NavigationType.Replace;
  const [sitting, dispatch] = useReducer(reduce, visit, sittingDownAt);
  if (chessPlaces.landsOnTheGame(hash) && sitting.visit !== visit) {
    dispatch(writtenInPlace ? stayedSeated({visit}) : satDown(visit));
  }
  return {asked, id: asked === chessPlaces.newGame ? sitting.newGameId : asked};
};
