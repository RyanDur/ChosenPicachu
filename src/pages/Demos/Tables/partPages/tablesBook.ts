import {Maybe, maybe} from '@ryandur/sand';
import {PartPlace, TablePart, tableParts} from './tableParts';
import {Tutorial, tableTutorials} from './tableTutorials';

export type BookPart = TablePart | Tutorial;

type PlacedPart = {part: BookPart; place: PartPlace};

const inOrder: readonly PlacedPart[] = [
  ...tableParts.inOrder.map(part => ({part, place: tableParts.placeOf(part)})),
  ...tableTutorials.all().map(tutorial => ({part: tutorial, place: tableTutorials.placeOf(tutorial)}))
];

const places: PartPlace[] = inOrder.map(({place}) => place);

const besides = (part: BookPart, step: number): Maybe<PartPlace> =>
  maybe(places[inOrder.findIndex(placed => placed.part === part) + step]);

export const tablesBook = {
  partCount: places.length,
  previousOf: (part: BookPart): Maybe<PartPlace> => besides(part, -1),
  nextOf: (part: BookPart): Maybe<PartPlace> => besides(part, 1)
};
