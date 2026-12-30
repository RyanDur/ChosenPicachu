import {asyncFailure, asyncTryCatch, maybe, Result} from '@ryandur/sand';
import type {LichessBrowser} from '../lichessBrowser';

const bytesInASecret = 32;

const inAnAddress = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

const secret = (crypto: Pick<LichessBrowser['crypto'], 'getRandomValues'>): string =>
  inAnAddress(crypto.getRandomValues(new Uint8Array(bytesInASecret)));

const challengeFor = ({subtle}: Pick<LichessBrowser['crypto'], 'subtle'>, kept: string): Result.Async<string, 'insecure'> => maybe(subtle)
  .map(hashes => asyncTryCatch(
    () => hashes.digest('SHA-256', new TextEncoder().encode(kept)),
    (): 'insecure' => 'insecure'
  ))
  .orElse(asyncFailure<'insecure', ArrayBuffer>('insecure'))
  .map(digest => inAnAddress(new Uint8Array(digest)));

export const proofKey = {secret, challengeFor};
