import {calendar, MomentKey, MonthHeading} from '../calendar';

type Headings = typeof calendar.headings;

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

type SharedYearBriefs = Record<SharedYears, string> & LoneMonthBan & MixedYearBan;

const briefs: SharedYearBriefs = {
  '1995': 'Two concerns moved in 1995. At Netscape, Brendan Eich wrote the interpreter for a scripting language in about ten days, a glue language for web designers beside Java for the components, and the page could respond. At the IETF, the first HTML standard was written after the fact: HTML 2.0, published in November, is the set of tags the browsers already used, collected and defined, because each browser had added its own and the language was becoming ill-defined.',
  '1996': 'Two concerns moved in 1996. Markup still carried presentation because nothing else could, Netscape’s tags multiplied the dialects, and in Navigator 4, which came the next year, CSS itself ran as JavaScript. In December 1996 CSS level 1 became a W3C Recommendation, the first standard for the look, ahead of every browser and set to stay ahead for years.',
  '2014': 'Two concerns moved in 2014. In July Flux’s code went public. Flux is a pattern in which data moves one way through a page instead of binding both ways. In October HTML5 became a W3C Recommendation, and the rules the browsers had been following were written down.'
};

type TimelineEntry =
  | {readonly type: 'moment'; readonly key: MomentKey}
  | {
    readonly type: 'sharedYear'; readonly year: string; readonly inBrief: string;
    readonly moments: readonly MomentKey[];
  };

const entriesOf = (moments: readonly MomentKey[]): readonly TimelineEntry[] =>
  moments.reduce<readonly TimelineEntry[]>((entries, key) => {
    const {date} = calendar.headings[key];
    if (date.type === 'year') return [...entries, {type: 'moment', key}];
    const {year} = date;
    return entries.some(entry => entry.type === 'sharedYear' && entry.year === year)
      ? entries
      : [...entries, {
        type: 'sharedYear',
        year,
        inBrief: briefs[year],
        moments: moments.filter(other => calendar.headings[other].date.year === year)
      }];
  }, []);

export const sharedYears = {entriesOf};
