import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';

const inOrder = [
  'cernNeedsToShare',
  'structureArrives',
  'webGoesPublic',
  'presentationLeavesHome',
  'behaviorBorn',
  'htmlTwo',
  'needOutrunsStandards',
  'cssOne',
  'ecmaScript',
  'browsersAgree',
  'wiredRedesign',
  'zenGarden',
  'browsersTakePen',
  'pageBecomesApplication',
  'defaultsAgree',
  'esFive',
  'frameworks',
  'cssTwoOne',
  'someoneNeedsComponents',
  'oneDirection',
  'html5SaysIt',
  'documentComesBack',
  'constantsNeedHome',
  'elementsArrive'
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
  cernNeedsToShare: inYear('1989', 'CERN needs to share what it knows'),
  structureArrives: inYear('1990', 'The information needs one interface'),
  webGoesPublic: inYear('1991', 'The web needs collaborators'),
  presentationLeavesHome: inYear('1994', 'Authors need control of the look'),
  behaviorBorn: inMonth({year: '1995', month: 5}, 'Pages need to respond'),
  htmlTwo: inMonth({year: '1995', month: 11}, 'The browsers’ tags need a standard'),
  needOutrunsStandards: inMonth({year: '1996', month: 8}, 'The pages need to look the same'),
  cssOne: inMonth({year: '1996', month: 12, day: 17}, 'The style sheet needs a standard'),
  ecmaScript: inYear('1997', 'The language needs a standard'),
  browsersAgree: inYear('1998', 'The browsers need to agree'),
  wiredRedesign: inYear('2002', 'Someone needs to go first'),
  zenGarden: inYear('2003', 'The separation needs proof'),
  browsersTakePen: inYear('2004', 'The standard needs the real world'),
  pageBecomesApplication: inYear('2005', 'The page needs to update in place'),
  defaultsAgree: inYear('2007', 'The defaults need to agree'),
  esFive: inYear('2009', 'The standard needs to move again'),
  frameworks: inYear('2010', 'The application needs a frame'),
  cssTwoOne: inYear('2011', 'The specification needs its tests'),
  someoneNeedsComponents: inYear('2013', 'Someone needs components'),
  oneDirection: inMonth({year: '2014', month: 7}, 'The data needs one direction'),
  html5SaysIt: inMonth({year: '2014', month: 10}, 'The rules need writing down'),
  documentComesBack: inYear('2016', 'The document needs to come first'),
  constantsNeedHome: inYear('2017', 'The constants need a home'),
  elementsArrive: inYear('2025', 'The elements need to arrive')
} satisfies Record<MomentKey, YearHeading | MonthHeading>;

export type SharedYear = {
  readonly inBrief: string;
};

type Headings = typeof headings;

type MomentYear<Key extends MomentKey> = Headings[Key]['date']['year'];

type MonthMomentKeys = {[Key in MomentKey]: Headings[Key] extends MonthHeading ? Key : never}[MomentKey];

type YearMomentKeys = Exclude<MomentKey, MonthMomentKeys>;

type MonthMomentYears = MomentYear<MonthMomentKeys>;

type YearMomentYears = MomentYear<YearMomentKeys>;

type LoneMonthYears = {
  [Key in MonthMomentKeys]: MomentYear<Key> extends MomentYear<Exclude<MonthMomentKeys, Key>> ? never : MomentYear<Key>
}[MonthMomentKeys];

type LoneMonthBan = Record<LoneMonthYears, never>;

type MixedYearBan = Record<Extract<MonthMomentYears, YearMomentYears>, never>;

type SharedYears = Exclude<Exclude<MonthMomentYears, YearMomentYears>, LoneMonthYears>;

type SharedYearBriefs = Record<SharedYears, SharedYear> & LoneMonthBan & MixedYearBan;

const sharedYears: SharedYearBriefs = {
  '1995': {
    inBrief: 'Two concerns moved in 1995. At Netscape, Brendan Eich wrote the interpreter for a scripting language in about ten days, a glue language for web designers beside Java for the components, and the page could respond. At the IETF, the first HTML standard was written after the fact: HTML 2.0, published in November, is the set of tags the browsers already used, collected and defined, because each browser had added its own and the language was becoming ill-defined.'
  },
  '1996': {
    inBrief: 'Two concerns moved in 1996. Markup still carried presentation because nothing else could, Netscape’s tags multiplied the dialects, and in Navigator 4, which came the next year, CSS itself ran as JavaScript. In December 1996 CSS level 1 became a W3C Recommendation, the first standard for the look, ahead of every browser and set to stay ahead for years.'
  },
  '2014': {
    inBrief: 'Two concerns moved in 2014. In July Flux’s code went public. Flux is a pattern in which data moves one way through a page instead of binding both ways. In October HTML5 became a W3C Recommendation, and the rules the browsers had been following were written down.'
  }
};

export const calendar = {inOrder, headings, sharedYears, isoDateOf, monthOf};
