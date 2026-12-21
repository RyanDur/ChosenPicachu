import {FC} from 'react';
import {not} from '@ryandur/sand';
import {CarriedLink, linkClick} from '@navigation/carried-link';
import {chessPlaces} from '../chessPlaces';
import {useFriendsChallenged} from './useFriendsChallenged';

type ChallengeCellProps = {readonly friend: string};

export const ChallengeCell: FC<ChallengeCellProps> = ({friend}) => {
  const {whenOffered} = useFriendsChallenged();
  return <td className="friend-cell friend-choice">
    {whenOffered(onChallenged => <CarriedLink to={chessPlaces.toChallenge(friend)}
      leaving={chessPlaces.leftToChallenge} aria-label={`Challenge ${friend}`}
      onClick={click => {
        if (not(linkClick.opensElsewhere(click))) onChallenged();
      }}
      className="friend-go card hairline-outline ink rounded-corners paragraph attentive reachable">
      Challenge</CarriedLink>)}
  </td>;
};
