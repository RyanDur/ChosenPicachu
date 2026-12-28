import type {Page} from '@playwright/test';

export const addressTrail = (page: Page) => {
  const visited: URL[] = [];
  page.on('framenavigated', frame => {
    if (frame === page.mainFrame()) visited.push(new URL(frame.url()));
  });
  return {
    searchesAt: (path: string): string[] =>
      [...new Set(visited.filter(url => url.pathname.endsWith(path)).map(url => url.search))]
  };
};
