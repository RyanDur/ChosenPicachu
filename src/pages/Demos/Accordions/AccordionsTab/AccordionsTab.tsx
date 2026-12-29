import {FC, ReactNode} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {Exhibit} from '../../Exhibit';
import {FoldType} from '../../readerSettings';
import {carve, Line, lines, Sample} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {MdnLink} from '@components/MdnLink';
import {NumberedListing, NumberedNote} from '../../tutorial/NumberedListing';
import inclusiveDetailsSource from '../InclusiveDetails.tsx?sample';
import exclusiveDetailsSource from '../ExclusiveDetails.tsx?sample';
import {InclusiveDetails} from '../InclusiveDetails';
import {ExclusiveDetails} from '../ExclusiveDetails';
import {accordionParts} from '../partPages';
import {PartsLayout} from '../../PartsLayout';
import {FoldTypeDial} from '../FoldTypeDial';
import {tabHeadings} from '../tabHeadings';
import '../../Passages.css';
import './AccordionsTab.css';

type HtmlAloneBuild = {
  readonly Accordion: FC;
  readonly source: Sample;
  readonly listedLines: readonly Line[];
  readonly notes: ReactNode;
};

const listedFolds = (source: Sample): Line[] => carve.between(source, '<ul>', '</ul>');

const theDetailsNote = <NumberedNote value={1}>A <MdnLink path="Web/HTML/Element/details"
  className="inverse-signpost">details</MdnLink> element holds a <MdnLink path="Web/HTML/Element/summary"
  className="inverse-signpost">summary</MdnLink> and the content it hides.</NumberedNote>;

const theSummaryNote = <NumberedNote value={2}>The summary is the bar. Press one and the browser shows the
  rest.</NumberedNote>;

const htmlAloneBuilds: Record<FoldType, HtmlAloneBuild> = {
  inclusive: {
    Accordion: InclusiveDetails,
    source: inclusiveDetailsSource,
    listedLines: lines.numbered(lines.numbered(listedFolds(inclusiveDetailsSource), '<details open>', [1]),
      '<summary>basalt', [2]),
    notes: <>{theDetailsNote}{theSummaryNote}</>
  },
  exclusive: {
    Accordion: ExclusiveDetails,
    source: exclusiveDetailsSource,
    listedLines: lines.numbered(lines.numbered(listedFolds(exclusiveDetailsSource), '<details name', [1, 3]),
      '<summary>basalt', [2]),
    notes: <>{theDetailsNote}{theSummaryNote}
      <NumberedNote value={3}>Details that share a <MdnLink path="Web/HTML/Element/details#name"
        className="inverse-signpost">name</MdnLink> close one another. It needs no CSS and no script.</NumberedNote>
    </>
  }
};

export const AccordionsTab: FC = () => {
  const {foldType} = useControls();
  const {Accordion: HtmlAlone, source: htmlAloneSource, listedLines, notes} = htmlAloneBuilds[foldType];
  return <PartsLayout>
    <header className="tab-introduction accordions-opening">
      <p className="paragraph">This tab builds an accordion: a list of parts, each with a bar you press to show or hide
        the text under it. This page calls one of them a fold. A web page is written in three languages. HTML says what
        is on the page, CSS says how it looks and moves, and script says what happens when you act. Sliding a fold open
        is the hard part. For years, CSS could move a height to a number but not to the height the text needs, so the
        older ways each worked around it: guess a height, measure it with script, or set one in advance. Each has a
        cost.</p>
      <p className="paragraph">You don’t always need all three. HTML does some jobs alone, and HTML with CSS does more,
        before you need script. If you know how each one works, you can choose the one the job needs. By the end you
        can build an accordion in HTML alone, make it slide with CSS, keep one fold open at a time, and say which
        language each job needed and why. The accordion on this page is HTML alone. Nothing here leans on another
        tab.</p>
    </header>
    <Exhibit name={accordionParts.titleOf('html-alone-heading')} heading="html-alone-heading" writtenIn={['html']}>
      <figure className="snapping">
        <HtmlAlone/>
      </figure>
      <footer className="field silver-rule-above bottom-rounded-corners">
        <ul>
          <FoldTypeDial/>
        </ul>
      </footer>
    </Exhibit>
    <section aria-labelledby={tabHeadings.exhibitSource} className="exhibit-source">
      <h2 id={tabHeadings.exhibitSource} className="sub-title bold">The exhibit’s source</h2>
      <ol className="passages raised-card padded">
        <li className="passage">
          <p className="paragraph">An HTML page is made of elements. Most are a pair of tags, such
            as <code className="monospaced">{'<details>'}</code> and <code className="monospaced">{'</details>'}</code>,
            around what they hold. A few, such as <code className="monospaced">{'<input>'}</code>, are a single tag
            and hold nothing.</p>
        </li>
      </ol>
      <NumberedListing heading="HTML · the exhibit’s source" source={htmlAloneSource}>
        <pre className="snippet listing"><code><InkedLines label="HTML" lines={listedLines}/></code></pre>
        <ol className="notes field-inverse-filled inverse-ink">{notes}</ol>
      </NumberedListing>
      <ol className="passages raised-card padded">
        <li className="passage">
          <p className="paragraph">Press a summary again and the browser hides what it showed. When a details is open,
            the browser marks it with an open attribute. An attribute is a name, often with a value, written inside an
            element’s opening tag. Write open on the details, as basalt has it, and the fold starts open.</p>
        </li>
        <li className="passage">
          <p className="paragraph">The fold type under the accordion is a dial: a control on the page that sets how a
            build behaves.</p>
        </li>
        <li className="passage">
          <p className="paragraph">The browser also remembers whether each fold is open, and says so to a screen
            reader, which is software that reads the page aloud. The fold does not slide. The parts in the list make
            it slide, each on a page of its own, starting with how we did it before the browser could.</p>
        </li>
        <li className="passage">
          <p className="paragraph">A style sheet is a file of rules. A rule has a selector, which names the elements it
            applies to. It also has properties. A property is one aspect of a look, like a height or a color, given a
            value.</p>
        </li>
        <li className="passage">
          <p className="paragraph">The site’s reset, the style sheet that sets every element’s defaults, slides every
            details where the browser can. This accordion turns that off, so you see what HTML alone does.</p>
        </li>
      </ol>
    </section>
  </PartsLayout>;
};
