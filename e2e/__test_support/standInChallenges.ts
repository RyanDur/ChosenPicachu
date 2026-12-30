import type {BrowserContext} from '@playwright/test';
import {lineStreams} from './lineStreams';

// the id is the one standInGames opens its first game with: a challenge's id becomes its game's
const fromIris = {
  id: 'Xe0KZgVJ', status: 'created',
  challenger: {id: 'iris_mori', name: 'iris_mori', rating: 1500},
  destUser: {id: 'ryan_d', name: 'Ryan_D', rating: 1500},
  variant: {key: 'standard', name: 'Standard', short: 'Std'}, rated: false, speed: 'rapid',
  timeControl: {type: 'clock', limit: 600, increment: 5, show: '10+5'}, color: 'white', finalColor: 'white'
};

export const standInChallenges = {
  waitsFor: async (context: BrowserContext) => {
    const declinedWith: (string | null)[] = [];
    await lineStreams.servedAt(context, '**/lichess/api/stream/event', () => ({type: 'challenge', challenge: fromIris}));
    await context.route('**/lichess/api/challenge/*/accept', route => route.fulfill({json: {ok: true}}));
    await context.route('**/lichess/api/challenge/*/decline', async route => {
      declinedWith.push(route.request().postData());
      await route.fulfill({json: {ok: true}});
    });
    return {declinedWith};
  }
};
