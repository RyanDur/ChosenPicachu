import {asyncResult, Result} from '@ryandur/sand';

const bytesInASecret = 32;

const inAnAddress = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

const secret = (): string => inAnAddress(crypto.getRandomValues(new Uint8Array(bytesInASecret)));

const challengeFor = (kept: string): Result.Async<string, never> =>
  asyncResult<ArrayBuffer, never>(crypto.subtle.digest('SHA-256', new TextEncoder().encode(kept)))
    .map(digest => inAnAddress(new Uint8Array(digest)));

export const proofKey = {secret, challengeFor};
