import {Museum} from '@pages/Gallery/museum';

const names: Record<Museum, string> = {
  [Museum.AIC]: 'The Art Institute of Chicago',
  [Museum.HARVARD]: 'Harvard Art Museums',
  [Museum.VAM]: 'The Victoria and Albert Museum',
  [Museum.CLEVELAND]: 'The Cleveland Museum of Art'
};

type Museums = {
  readonly all: readonly {display: string; param: Museum}[];
  readonly named: (museum: Museum) => string;
};

export const museums: Museums = {
  all: Object.values(Museum).map(param => ({display: names[param], param})),
  named: museum => names[museum]
};
