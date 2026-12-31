import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';

const inOrder = [
  'firstWebProposal',
  'firstBrowser',
  'newsgroupPosts',
  'cascadeDraft',
  'scriptingLanguage',
  'htmlTwo',
  'vendorTags',
  'cssOne',
  'ecmaScript',
  'boxAcidTest',
  'wiredRedesign',
  'zenGarden',
  'whatwgFounding',
  'ajaxNaming',
  'styleReset',
  'esFive',
  'frameworks',
  'cssTwoOne',
  'scriptComponents',
  'fluxPattern',
  'htmlFive',
  'serverRendering',
  'customProperties',
  'platformControls'
] as const;

export type MomentKey = typeof inOrder[number];

export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

type YearDate<Year extends string = string> = {readonly type: 'year'; readonly year: Year};

type MonthDate<Year extends string = string> =
  | {readonly type: 'month'; readonly year: Year; readonly month: Month}
  | {readonly type: 'day'; readonly year: Year; readonly month: Month; readonly day: number};

export type YearHeading<Year extends string = string> = {date: YearDate<Year>; title: string; id: string};

export type MonthHeading<Year extends string = string> = {date: MonthDate<Year>; title: string; id: string};

type MonthDateParts<Year extends string> = {readonly year: Year; readonly month: Month; readonly day?: number};

const idOf = (title: string): string => title.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').join('-');

const inYear = <const Year extends string>(year: Year, title: string): YearHeading<Year> =>
  ({date: {type: 'year', year}, title, id: idOf(title)});

const inMonth = <const Year extends string>(
  {year, month, day}: MonthDateParts<Year>,
  title: string
): MonthHeading<Year> => ({
  date: maybe(day).either(
    (onDay): MonthDate<Year> => ({type: 'day', year, month, day: onDay}),
    (): MonthDate<Year> => ({type: 'month', year, month})),
  title,
  id: idOf(title)
});

const twoDigits = (part: number): string => String(part).padStart(2, '0');

const isoDateOf = (date: MonthDate): string => unions.caseOf(date, {
  month: ({year, month}): string => `${year}-${twoDigits(month)}`,
  day: ({year, month, day}): string => `${year}-${twoDigits(month)}-${twoDigits(day)}`
});

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const monthOf = (date: MonthDate): string => months[date.month - 1];

const headings = {
  firstWebProposal: inYear('1989', 'CERN needs to share what it knows'),
  firstBrowser: inYear('1990', 'The information needs one interface'),
  newsgroupPosts: inYear('1991', 'The web needs collaborators'),
  cascadeDraft: inYear('1994', 'Authors need control of the look'),
  scriptingLanguage: inMonth({year: '1995', month: 5}, 'Pages need to respond'),
  htmlTwo: inMonth({year: '1995', month: 11}, 'The browsers’ tags need a standard'),
  vendorTags: inMonth({year: '1996', month: 8}, 'The pages need to look the same'),
  cssOne: inMonth({year: '1996', month: 12, day: 17}, 'The style sheet needs a standard'),
  ecmaScript: inYear('1997', 'The language needs a standard'),
  boxAcidTest: inYear('1998', 'The browsers need to agree'),
  wiredRedesign: inYear('2002', 'Someone needs to go first'),
  zenGarden: inYear('2003', 'The separation needs proof'),
  whatwgFounding: inYear('2004', 'The standard needs the real world'),
  ajaxNaming: inYear('2005', 'The page needs to update in place'),
  styleReset: inYear('2007', 'The defaults need to agree'),
  esFive: inYear('2009', 'The standard needs to move again'),
  frameworks: inYear('2010', 'The application needs a frame'),
  cssTwoOne: inYear('2011', 'The specification needs its tests'),
  scriptComponents: inYear('2013', 'Someone needs components'),
  fluxPattern: inMonth({year: '2014', month: 7}, 'The data needs one direction'),
  htmlFive: inMonth({year: '2014', month: 10}, 'The rules need writing down'),
  serverRendering: inYear('2016', 'The document needs to come first'),
  customProperties: inYear('2017', 'The constants need a home'),
  platformControls: inYear('2025', 'The elements need to arrive')
} satisfies Record<MomentKey, YearHeading | MonthHeading>;

export const calendar = {inOrder, headings, isoDateOf, monthOf};
