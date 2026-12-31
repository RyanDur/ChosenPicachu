/**
 * @param {number} port
 * @returns {Record<keyof typeof import('../../src/transport/emptyEnvironment').emptyEnvironment, string>}
 */
export const stageEnvironment = port => ({
  tradeFeed: `ws://localhost:${port}/ws-feed`,
  tradeProduct: 'BTC-USD',
  tradeHistory: '/trade-history',
  aicDomain: '/aic',
  aicPictures: '/aic-image',
  harvardDomain: '/harvard',
  harvardAPIKey: 'recorded',
  vamDomain: '/vam',
  vamPictures: '/vam-image',
  clevelandDomain: '/cleveland',
  usersDomain: '/api/users',
  lichessDomain: '/lichess',
  feedbackToken: 'recorded',
  feedbackEndpoint: '/feedback-graphql'
});
