import {FC} from 'react';
import {CarriedLink} from '@navigation/carried-link';
import {chessPlaces} from '../chessPlaces';
import {useFriendsChallenged} from './useFriendsChallenged';

type ChallengeCellProps = {readonly friend: string};

export const ChallengeCell: FC<ChallengeCellProps> = ({friend}) => {
  const challenged = useFriendsChallenged();
  return <td className="friend-cell friend-choice card">
    {challenged.isNothing ? null : <CarriedLink to={chessPlaces.toChallenge(friend)}
      leaving={chessPlaces.leftToChallenge} onClick={challenged.orNull()} aria-label={`Challenge ${friend}`}
      className="friend-go card hairline-outline ink rounded-corners paragraph attentive reachable">
      Challenge</CarriedLink>}
  </td>;
};
