window.__environment = {
  tradeFeed: import.meta.env.VITE_APP_TRADE_FEED,
  tradeProduct: import.meta.env.VITE_APP_TRADE_PRODUCT,
  tradeHistory: import.meta.env.VITE_APP_TRADE_HISTORY,
  aicDomain: import.meta.env.VITE_APP_API_AIC,
  aicPictures: import.meta.env.VITE_APP_AIC_PICTURES,
  harvardDomain: import.meta.env.VITE_APP_HARVARD_API,
  harvardAPIKey: import.meta.env.VITE_APP_HARVARD_API_KEY,
  vamDomain: import.meta.env.VITE_APP_VAM_API,
  vamPictures: import.meta.env.VITE_APP_VAM_PICTURES,
  clevelandDomain: import.meta.env.VITE_APP_CLEVELAND_API,
  usersDomain: import.meta.env.VITE_APP_USERS_API,
  lichessDomain: 'https://lichess.test',
  feedbackToken: import.meta.env.VITE_APP_FEEDBACK_TOKEN,
  feedbackEndpoint: 'https://api.github.com/graphql'
};

// jsdom has no service worker container; every page gets one its worker already controls, set before the environment
// reads it at load
Object.defineProperty(navigator, 'serviceWorker', {configurable: true, value: {controller: {}}});

export {};
