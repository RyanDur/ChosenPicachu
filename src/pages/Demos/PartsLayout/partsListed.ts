import {has, maybe} from '@ryandur/sand';

export type Language = 'HTML' | 'CSS' | 'JavaScript';

export type PartsEntry = {
  readonly to: string;
  readonly heading?: string;
  readonly name: string;
  readonly says: string;
  readonly languages: readonly Language[];
};

export type PartsGroup = {
  readonly label?: string;
  readonly entries: readonly PartsEntry[];
};

const entriesIn = (groups: readonly PartsGroup[]): readonly PartsEntry[] => groups.flatMap(({entries}) => entries);

const countWords = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

const countOf = (count: number): string => maybe(countWords[count]).orElse(`${count}`);

const partsOf = (count: number): string => `${countOf(count)} ${count === 1 ? 'part' : 'parts'}`;

const counted = (groups: readonly PartsGroup[]): string => partsOf(entriesIn(groups).length);

const startOf = (groups: readonly PartsGroup[], at: number): number => entriesIn(groups.slice(0, at)).length + 1;

const languagesMarked = (groups: readonly PartsGroup[]): boolean =>
  entriesIn(groups).some(({languages}) => has(languages));

type PartsListed = {
  counted: (groups: readonly PartsGroup[]) => string;
  startOf: (groups: readonly PartsGroup[], at: number) => number;
  languagesMarked: (groups: readonly PartsGroup[]) => boolean;
};

export const partsListed: PartsListed = {counted, startOf, languagesMarked};
