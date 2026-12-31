import {FC, ReactElement} from 'react';
import {matchOn, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {
  AjaxNaming,
  BoxAcidTest,
  CascadeDraft,
  CssOne,
  CssTwoOne,
  CustomProperties,
  EcmaScript,
  EsFive,
  FirstBrowser,
  FirstWebProposal,
  FluxPattern,
  Frameworks,
  HtmlFive,
  HtmlTwo,
  MomentConcernsContext,
  NewsgroupPosts,
  PlatformControls,
  ScriptComponents,
  ScriptingLanguage,
  ServerRendering,
  StyleReset,
  VendorTags,
  WhatwgFounding,
  WiredRedesign,
  ZenGarden
} from '../moments';
import {FullerStory} from '../moments/FullerStory';
import {MomentKey, calendar} from '../calendar';
import {concerns} from '../concerns';
import {numberWords} from '../numberWords';
import {timelineEntries} from './timelineEntries';
import '../Record.css';
import '../Moments.css';
import './Timeline.css';

const matchMoment = matchOn([...calendar.inOrder]);

const entries = timelineEntries.of(calendar.inOrder);

const TimelineMoment: FC<{moment: MomentKey}> = ({moment}) =>
  matchMoment(moment, {
    firstWebProposal: (): ReactElement => <FirstWebProposal/>,
    firstBrowser: (): ReactElement => <FirstBrowser/>,
    newsgroupPosts: (): ReactElement => <NewsgroupPosts/>,
    cascadeDraft: (): ReactElement => <CascadeDraft/>,
    scriptingLanguage: (): ReactElement => <ScriptingLanguage/>,
    htmlTwo: (): ReactElement => <HtmlTwo/>,
    vendorTags: (): ReactElement => <VendorTags/>,
    cssOne: (): ReactElement => <CssOne/>,
    ecmaScript: (): ReactElement => <EcmaScript/>,
    boxAcidTest: (): ReactElement => <BoxAcidTest/>,
    wiredRedesign: (): ReactElement => <WiredRedesign/>,
    zenGarden: (): ReactElement => <ZenGarden/>,
    whatwgFounding: (): ReactElement => <WhatwgFounding/>,
    ajaxNaming: (): ReactElement => <AjaxNaming/>,
    styleReset: (): ReactElement => <StyleReset/>,
    esFive: (): ReactElement => <EsFive/>,
    frameworks: (): ReactElement => <Frameworks/>,
    cssTwoOne: (): ReactElement => <CssTwoOne/>,
    scriptComponents: (): ReactElement => <ScriptComponents/>,
    fluxPattern: (): ReactElement => <FluxPattern/>,
    htmlFive: (): ReactElement => <HtmlFive/>,
    serverRendering: (): ReactElement => <ServerRendering/>,
    customProperties: (): ReactElement => <CustomProperties/>,
    platformControls: (): ReactElement => <PlatformControls/>
  }).orNull();

const momentCount = calendar.inOrder.length;

const momentCountInWords = numberWords.of(momentCount).orElse(String(momentCount));

const lowercased = (title: string): string => `${title.charAt(0).toLowerCase()}${title.slice(1)}`;

const joinedTitle = ([first, ...rest]: readonly string[]): string => [first, ...rest.map(lowercased)].join(', and ');

const SharedYearFold: FC<{year: string; inBrief: string; moments: readonly MomentKey[]}> = ({
  year, inBrief, moments
}) => {
  const heading = joinedTitle(moments.map(key => calendar.headings[key].title));
  return <li className="moment trim-rail-along">
    <time dateTime={year} className="year caption bold">{year}</time>
    <h3 className="moment-title sub-title void-dot-before">{heading}</h3>
    <p className="moment-summary paragraph in-brief">{inBrief}</p>
    <FullerStory>
      <ol className="moments-of-a-year timeline" aria-label={year}>
        {moments.map(key =>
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
      {entries.map(entry => unions.caseOf(entry, {
        moment: ({key}): ReactElement => <TimelineMoment key={key} moment={key}/>,
        sharedYear: ({year, inBrief, moments}): ReactElement =>
          <SharedYearFold key={year} year={year} inBrief={inBrief} moments={moments}/>
      }))}
    </ol>
    <p className="sub-title">
      Read the titles again, top to bottom: it is one sentence said {momentCountInWords} ways. Someone
      needs something, the community answers, and the platform learns the answer. The concert below reads the moments
      together.
    </p>
  </section>;
