import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '../../../Market';

export const stillDocument = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./still-frame')).map(({stillFrame}) => stillFrame.document(environment));
