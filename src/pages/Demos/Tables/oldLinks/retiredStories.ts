const param = 'living';

type RetiredStories = {
  readonly param: typeof param;
  readonly titleIdOf: (id: string) => string;
  readonly ids: {readonly still: string; readonly flow: string; readonly store: string};
};

export const retiredStories: RetiredStories = {
  param,
  titleIdOf: (id: string): string => `${param}-${id}-story`,
  ids: {still: 'still', flow: 'flow', store: 'store'}
};
