import {errors} from '@playwright/test';

export const endsInTime = (waited: Promise<void>): Promise<boolean> => waited.then(() => true, (missed: unknown) => {
  if (missed instanceof errors.TimeoutError) return false;
  throw missed;
});
