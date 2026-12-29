import {Museum} from '@components/museums/museum';

const names: Record<Museum, string> = {
  [Museum.AIC]: 'The Art Institute of Chicago',
  [Museum.HARVARD]: 'Harvard Art Museums',
  [Museum.VAM]: 'The Victoria and Albert Museum',
  [Museum.CLEVELAND]: 'The Cleveland Museum of Art'
};

type Museums = {
  readonly all: readonly {display: string; museum: Museum}[];
  readonly named: (museum: Museum) => string;
};

export const museums: Museums = {
  all: Object.values(Museum).map(museum => ({display: names[museum], museum})),
  named: museum => names[museum]
};
