import type {Language} from '../../../partsListed';

const drawn: readonly Language[] = ['HTML', 'CSS', 'JavaScript'];

const badges: Record<Language, string> = {HTML: 'HTML', CSS: 'CSS', JavaScript: 'JS'};

const joined = new Intl.ListFormat('en-GB', {type: 'conjunction'});

export const languagesUsed = {
  drawn,
  badgeOf: (language: Language): string => badges[language],
  spoken: (languages: readonly Language[]): string => `Uses ${joined.format(languages)}.`
};
