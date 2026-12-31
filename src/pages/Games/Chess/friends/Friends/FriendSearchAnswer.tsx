import {FC} from 'react';
import {has} from '@ryandur/sand';
import {ApprovalQuestion} from '../../seat/ApprovalQuestion';
import {useFriendSearch} from '../knownFriends';

type FriendSearchAnswerProps = {readonly id: string};

export const FriendSearchAnswer: FC<FriendSearchAnswerProps> = ({id}) => {
  const {said, needsApproval} = useFriendSearch();
  return <>
    <output id={id} className={has(said) ? 'caption' : 'off-screen'}>{said}</output>
    {needsApproval && <ApprovalQuestion/>}
  </>;
};
