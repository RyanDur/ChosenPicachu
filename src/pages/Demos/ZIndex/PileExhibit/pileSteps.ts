export type Step = 'block' | 'inline' | 'overlap' | 'z-index';

export type Flow = Extract<Step, 'block' | 'inline'>;

const flows: readonly Step[] = ['block', 'inline'];

export const pileSteps = {
  flowing: (step: Step): step is Flow => flows.includes(step)
};
