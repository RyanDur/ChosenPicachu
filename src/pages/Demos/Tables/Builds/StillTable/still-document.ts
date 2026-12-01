import {asyncResult, Result} from '@ryandur/sand';

export const stillDocument = (): Result.Async<string, unknown> =>
  asyncResult(import('./still-frame')).map(({stillFrame}) => stillFrame.document());
