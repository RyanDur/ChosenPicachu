import {Maybe, maybe} from '@ryandur/sand';
import {placeAddress} from '@navigation/searchParams';
import type {Language, PartsEntry, PartsIndex} from '../PartsLayout';
import {demoTab, Tabs} from '../tab';
import type {CurrentPart} from './currentPartContext';
import {Neighbor, neighbors} from './neighbors';

type PartFacts = {
  readonly name: string;
  readonly group?: string;
  readonly languages?: readonly Language[];
};

type BookContents<Part extends string> = {
  readonly tab: Tabs;
  readonly parts: Readonly<Record<Part, PartFacts>>;
  readonly entryOf: (part: Part, headingId: string) => Pick<PartsEntry, 'to' | 'heading' | 'says'>;
};

export type PartBook<Part extends string> = {
  readonly nameOf: (part: Part) => string;
  readonly ordinalOf: (part: Part) => number;
  readonly addressOf: (part: Part) => string;
  readonly headingIdOf: (part: Part) => string;
  readonly saysOf: (part: Part) => string;
  readonly currentPart: (part: Part) => CurrentPart;
  readonly index: PartsIndex;
};

const of = <Part extends string>({tab, parts, entryOf}: BookContents<Part>): PartBook<Part> => {
  const isPart = (name: string): name is Part => Object.keys(parts).includes(name);
  const written = Object.keys(parts).filter(isPart);
  const groups = [...new Set(written.map(part => parts[part].group))]
    .map(label => ({label, held: written.filter(part => parts[part].group === label)}));
  const inOrder = groups.flatMap(({held}) => held);

  const nameOf = (part: Part): string => parts[part].name;
  const ordinalOf = (part: Part): number => inOrder.indexOf(part) + 1;
  const headingIdOf = (part: Part): string => `${part}-heading`;
  const placeOf = (part: Part) => entryOf(part, headingIdOf(part));
  const addressOf = (part: Part): string => placeAddress.of(placeOf(part));
  const neighborOf = (part: Part, step: number): Maybe<Neighbor> =>
    maybe(inOrder[inOrder.indexOf(part) + step]).map((beside): Neighbor => ({
      type: 'part',
      title: `${ordinalOf(beside)}. ${nameOf(beside)}`,
      address: addressOf(beside)
    }));

  return {
    nameOf,
    ordinalOf,
    addressOf,
    headingIdOf,
    saysOf: part => placeOf(part).says,
    currentPart: part => ({
      heading: nameOf(part),
      headingId: headingIdOf(part),
      place: `${demoTab.names[tab]} · part ${ordinalOf(part)} of ${inOrder.length}`,
      previous: neighbors.before(tab, neighborOf(part, -1)),
      next: neighbors.after(tab, neighborOf(part, 1))
    }),
    index: groups.map(({label, held}) => ({
      label,
      entries: held.map(part => {
        const {name, languages = []} = parts[part];
        return {...placeOf(part), name, languages};
      })
    }))
  };
};

export const partBook = {of};
