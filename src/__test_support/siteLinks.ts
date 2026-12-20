const site = 'https://site.test';

export const siteLinks = {
  leadsAway: (href: string): boolean => new URL(href, site).origin !== site,
  searchOf: (address: string): URLSearchParams => new URL(address, site).searchParams
};
