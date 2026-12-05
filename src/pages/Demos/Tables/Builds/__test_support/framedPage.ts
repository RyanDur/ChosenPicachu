import {ReaderChoices, choicesMessage} from '../../choicesMessage';
import {choicesAppliedMessage} from '../../choicesAppliedMessage';
import {stillTable} from './still-table';

const says = (framed: Window, choices: ReaderChoices, origin = framed.origin): void => {
  framed.dispatchEvent(new MessageEvent('message', {data: choicesMessage.telling(choices), origin, source: framed.parent}));
};

const heardItApplied = (framed: Window): readonly HTMLElement[] => {
  const tablesWhenHeard: HTMLElement[] = [];
  const listening = new AbortController();
  onTestFinished(() => listening.abort());
  framed.parent.addEventListener('message', ({data}) => {
    const tableWhenHeard = stillTable.drawn().cloneNode(true);
    if (choicesAppliedMessage.heard(data) && tableWhenHeard instanceof HTMLElement) {
      tablesWhenHeard.push(tableWhenHeard);
    }
  }, {signal: listening.signal});
  return tablesWhenHeard;
};

export const framedPage = {says, heardItApplied};
