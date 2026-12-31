import {useEffect, useEffectEvent} from 'react';
import {useNavigate} from 'react-router';
import {usePlayer} from '@components/lichess';
import {Paths} from '@navigation';
import {useCarriedAddress} from '@navigation/searchParams';
import {chessPlaces, useBoardId} from '../chessAddress';
import {useKeptGames} from '../keptGames';

export const useSignOutDeparture = (): void => {
  const asked = useBoardId();
  const {isYours} = useKeptGames();
  const {onSignedOut} = usePlayer();
  const navigate = useNavigate();
  const plainDashboard = useCarriedAddress().without(chessPlaces.gameNames).toward(Paths.games).address;
  const leavesYourGame = useEffectEvent(() => {
    if (isYours(asked)) void navigate(plainDashboard, {replace: true});
  });
  useEffect(() => onSignedOut(() => leavesYourGame()), [onSignedOut]);
};
