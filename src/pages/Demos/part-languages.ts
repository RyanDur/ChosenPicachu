import type {Language} from './language';

const drawn: readonly Language[] = ['HTML', 'CSS', 'JavaScript'];

const marks: Record<Language, string> = {HTML: 'HTML', CSS: 'CSS', JavaScript: 'JS'};

const named = (languages: readonly Language[]): string => languages.length === 1
  ? languages[0]
  : `${languages.slice(0, -1).join(', ')} and ${languages[languages.length - 1]}`;

export const partLanguages = {
  drawn,
  markOf: (language: Language): string => marks[language],
  spoken: (languages: readonly Language[]): string => `Uses ${named(languages)}.`
};
