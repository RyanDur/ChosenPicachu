import {Line, lines} from '@components/samples';
import {RaisedCard} from '../../readerSettings';
import {Card} from './pileOrder';
import {Step} from './pileSteps';

const names: Record<RaisedCard, string> = {none: 'None', first: 'First', second: 'Second', third: 'Third'};

const pageRemainderLines: Record<Step, Line[]> = {
  block: [],
  inline: [lines.aside('<!-- more of the page -->'), lines.aside('<!-- more of the page -->')],
  overlap: [],
  'z-index': []
};

type PileCode = {
  names: Record<RaisedCard, string>;
  lineOf: (step: Step, raised: RaisedCard, card: Card) => Line;
  linesAfterCards: (step: Step) => Line[];
};

const lineWritten: Readonly<Record<Step, (raised: RaisedCard, card: Card) => Line>> = {
  block: (_, card) => lines.plain(`<p>${names[card]}</p>`),
  inline: (_, card) => lines.plain(`<span>${names[card]}</span>`),
  overlap: (_, card) => lines.plain(`<p class="card">${names[card]}</p>`),
  'z-index': (raised, card) => raised === card
    ? {...lines.plain(`<p class="card raised">${names[card]}</p>`), marked: true}
    : lines.plain(`<p class="card">${names[card]}</p>`)
};

export const pileCode: PileCode = {
  names,
  lineOf: (step, raised, card) => lineWritten[step](raised, card),
  linesAfterCards: step => pageRemainderLines[step]
};
