import type {MouseEvent} from 'react';
import {not} from '@ryandur/sand';

type LinkClick = Pick<MouseEvent, 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>;

const opensElsewhere = ({altKey, ctrlKey, metaKey, shiftKey}: LinkClick): boolean =>
  altKey || ctrlKey || metaKey || shiftKey;

const closesItsPopover = (event: MouseEvent<HTMLElement>): void => {
  const {target, currentTarget: popover} = event;
  if (not(opensElsewhere(event)) && target instanceof HTMLAnchorElement) popover.hidePopover();
};

export const linkClick = {closesItsPopover, opensElsewhere};
