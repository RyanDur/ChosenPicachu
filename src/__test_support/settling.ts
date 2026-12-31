import {waitFor} from '@testing-library/react';

type Passes = (milliseconds: number) => Promise<void>;

// what the step set off reaches the other side a few real milliseconds later, so a spec that says it did not
// happen reads after them; waitFor is the public way to lift React's act check meanwhile
const settles = (): Promise<void> => waitFor(() => new Promise<void>(resolve => setTimeout(resolve, 20)));

const after = (passes: Passes): Passes => async milliseconds => {
  await passes(milliseconds);
  await settles();
};

export const settling = {after};
