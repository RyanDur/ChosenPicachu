import type {Language} from './language';

const drawn: readonly Language[] = ['HTML', 'CSS', 'JavaScript'];

const marks: Record<Language, string> = {HTML: 'HTML', CSS: 'CSS', JavaScript: 'JS'};

const joined = new Intl.ListFormat('en-GB', {type: 'conjunction'});

export const partLanguages = {
  drawn,
  markOf: (language: Language): string => marks[language],
  spoken: (languages: readonly Language[]): string => `Uses ${joined.format(languages)}.`
};
