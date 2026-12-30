import {FC, ReactElement} from 'react';
import {matchOn, some} from '@ryandur/sand';
import {
  BehaviorBorn,
  BrowsersAgree,
  BrowsersTakePen,
  MomentConcernsContext,
  ConstantsNeedHome,
  CssOne,
  CssTwoOne,
  DefaultsAgree,
  DocumentComesBack,
  EcmaScript,
  ElementsArrive,
  EsFive,
  Frameworks,
  FullerStory,
  Html5SaysIt,
  HtmlTwo,
  CernNeedsToShare,
  NeedOutrunsStandards,
  OneDirection,
  PageBecomesApplication,
  PresentationLeavesHome,
  SomeoneNeedsComponents,
  numberWords,
  StructureArrives,
  WebGoesPublic,
  WiredRedesign,
  ZenGarden
} from './moments';
import {MomentKey, calendar, SharedYear} from './calendar';
import {concerns} from './concerns';

const matchMoment = matchOn([...calendar.inOrder]);

type Entry = {readonly type: 'moment'; readonly key: MomentKey}
  | {
    readonly type: 'shared year';
    readonly year: string;
    readonly momentsInTheYear: readonly MomentKey[];
    readonly sharedYear: SharedYear;
  };

const entries = calendar.inOrder.reduce<readonly Entry[]>((entriesSoFar, key) => {
  const {date} = calendar.headings[key];
  if (date.type === 'year') return [...entriesSoFar, {type: 'moment', key}];
  const {year} = date;
  return entriesSoFar.some(entry => entry.type === 'shared year' && entry.year === year)
    ? entriesSoFar
    : [...entriesSoFar, {
      type: 'shared year',
      year,
      momentsInTheYear: calendar.inOrder.filter(other => calendar.headings[other].date.year === year),
      sharedYear: calendar.sharedYears[year]
    }];
}, []);

const TimelineMoment: FC<{moment: MomentKey}> = ({moment}) =>
  matchMoment(moment, {
    cernNeedsToShare: (): ReactElement => <CernNeedsToShare/>,
    structureArrives: (): ReactElement => <StructureArrives/>,
    webGoesPublic: (): ReactElement => <WebGoesPublic/>,
    presentationLeavesHome: (): ReactElement => <PresentationLeavesHome/>,
    behaviorBorn: (): ReactElement => <BehaviorBorn/>,
    htmlTwo: (): ReactElement => <HtmlTwo/>,
    needOutrunsStandards: (): ReactElement => <NeedOutrunsStandards/>,
    cssOne: (): ReactElement => <CssOne/>,
    ecmaScript: (): ReactElement => <EcmaScript/>,
    browsersAgree: (): ReactElement => <BrowsersAgree/>,
    wiredRedesign: (): ReactElement => <WiredRedesign/>,
    zenGarden: (): ReactElement => <ZenGarden/>,
    browsersTakePen: (): ReactElement => <BrowsersTakePen/>,
    pageBecomesApplication: (): ReactElement => <PageBecomesApplication/>,
    defaultsAgree: (): ReactElement => <DefaultsAgree/>,
    esFive: (): ReactElement => <EsFive/>,
    frameworks: (): ReactElement => <Frameworks/>,
    cssTwoOne: (): ReactElement => <CssTwoOne/>,
    someoneNeedsComponents: (): ReactElement => <SomeoneNeedsComponents/>,
    oneDirection: (): ReactElement => <OneDirection/>,
    html5SaysIt: (): ReactElement => <Html5SaysIt/>,
    documentComesBack: (): ReactElement => <DocumentComesBack/>,
    constantsNeedHome: (): ReactElement => <ConstantsNeedHome/>,
    elementsArrive: (): ReactElement => <ElementsArrive/>
  }).orNull();

const momentCount = calendar.inOrder.length;

const momentCountInWords = numberWords.of(momentCount).orElse(String(momentCount));

const lowercased = (title: string): string => `${title.charAt(0).toLowerCase()}${title.slice(1)}`;

const joinedTitle = ([first, ...rest]: readonly string[]): string => [first, ...rest.map(lowercased)].join(', and ');

const SharedYearFold: FC<{year: string; momentsInTheYear: readonly MomentKey[]; sharedYear: SharedYear}> = ({
  year,
  momentsInTheYear,
  sharedYear: {inBrief}
}) => {
  const heading = joinedTitle(momentsInTheYear.map(key => calendar.headings[key].title));
  return <li className="moment trim-rail-along">
    <time dateTime={year} className="year caption bold">{year}</time>
    <h3 className="moment-title sub-title void-dot-before">{heading}</h3>
    <p className="moment-summary paragraph in-brief">{inBrief}</p>
    <FullerStory>
      <ol className="moments-of-a-year timeline" aria-label={year}>
        {momentsInTheYear.map(key =>
          <MomentConcernsContext.Provider key={key} value={some(concerns.ofMoment(key))}>
            <TimelineMoment moment={key}/>
          </MomentConcernsContext.Provider>)}
      </ol>
    </FullerStory>
  </li>;
};

export const Timeline: FC = () =>
  <section className="record trim-rule-above" aria-labelledby="the-record">
    <h2 className="record-title title" id="the-record">How the web got its languages</h2>
    <ol className="timeline" aria-label="the timeline">
      {entries.map(entry => entry.type === 'moment'
        ? <TimelineMoment key={entry.key} moment={entry.key}/>
        : <SharedYearFold key={entry.year} year={entry.year}
          momentsInTheYear={entry.momentsInTheYear} sharedYear={entry.sharedYear}/>)}
    </ol>
    <p className="sub-title">
      Read the titles again, top to bottom: it is one sentence said {momentCountInWords} ways. Someone
      needs something, the community answers, and the platform learns the answer. The concert below reads the moments
      together.
    </p>
  </section>;
