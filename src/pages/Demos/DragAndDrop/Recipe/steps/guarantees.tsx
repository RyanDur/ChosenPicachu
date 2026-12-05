import {FC} from 'react';
import {Motion, Origin, useControls} from '../../../Controls';
import {Tell} from '../../../Recipe';

const origins: Record<Origin, string> = {
  keep: 'The card at rest stays in sight, so nothing vanishes while you decide.',
  hide: 'One card rides the pointer, so you see one card, not two.'
};

const motions: Record<Motion, string> = {
  animated: 'And the crossed card slides into place, so you can follow the swap instead of seeing a jump.',
  static: 'And the reorder lands instantly, so nothing competes with the browser’s drag.'
};

export const ListGuarantees: FC = () => {
  const {origin, motion} = useControls();
  return <Tell>This particular list keeps three more promises. The order changes as you drag, so the item’s old
    place stays reachable until you let go. {origins[origin]} {motions[motion]}</Tell>;
};
