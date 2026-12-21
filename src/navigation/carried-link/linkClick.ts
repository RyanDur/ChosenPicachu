import type {MouseEvent} from 'react';

type LinkClick = Pick<MouseEvent, 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>;

const opensElsewhere = ({altKey, ctrlKey, metaKey, shiftKey}: LinkClick): boolean =>
  altKey || ctrlKey || metaKey || shiftKey;

export const linkClick = {opensElsewhere};
