const param = 'living';

type LivingStories = {
  readonly param: typeof param;
  readonly titleIdOf: (id: string) => string;
  readonly ids: {readonly still: string; readonly flow: string; readonly store: string};
};

export const livingStories: LivingStories = {
  param,
  titleIdOf: (id: string): string => `${param}-${id}-story`,
  ids: {still: 'still', flow: 'flow', store: 'store'}
};
