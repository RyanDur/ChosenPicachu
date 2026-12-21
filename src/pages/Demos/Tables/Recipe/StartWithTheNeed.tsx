import {FC, Fragment, useId} from 'react';
import {classes} from '@components';
import {attributionLook, quotationLook, quoteLook} from '@components/Quotation';
import {DemoTopics} from '@pages/Demos';
import {TabLink} from '@pages/Demos/TabLink';
import {DemoLink} from '@pages/Demos/DemoLink';
import {accordionParts} from '@pages/Demos/Accordions/part-pages';
import {maybeTaughtAt} from '@pages/Demos/Charts';
import {PartLink as ZIndexPartLink} from '@pages/Demos/ZIndexDemo';
import './StartWithTheNeed.css';
import {dragSortBook} from '@pages/Demos/DragAndDrop';

const keyboardPart = dragSortBook.theSameMovesFromTheKeyboard.address;

const headingLook = 'caption uppercase';

const needs: [string, string][] = [
  ['the numbers are old', 'The numbers have to stay current by themselves.'],
  ['never next to each other', 'The trader compares measures with each other, and chooses which ones sit side by side.'],
  ['changes through the day', 'The order belongs to the trader, and they change it while they work.'],
  ['on top without hunting for it',
    'What matters most has to reach the top, placed by the trader’s hand or ranked by a number they choose.'],
  ['can’t read them to the cent', 'Every number has to be readable in full.'],
  ['I don’t want to wait for it', 'A change shows at once, with nothing to submit and no page to reload.']
];

export const StartWithTheNeed: FC = () => {
  const toldId = useId();
  const buildsOnId = useId();
  return <>
    <section className="what-the-trader-told-us" aria-labelledby={toldId}>
      <h3 id={toldId} className={headingLook}>What the trader told us</h3>
      <p className="paragraph">We asked a trader how they follow the market through a day. This is part of what they
        said.</p>
      <figure className={quotationLook}>
        <blockquote><p className={classes.of(quoteLook, 'paragraph')}>I watch the market all day. By the time I refresh
          the page, the numbers are old. I’m always comparing the same few things, buys against sells, and they are
          never next to each other. What matters most to me changes through the day, and I want it on top without
          hunting for it. Some of the prices are cut off, so I can’t read them to the cent. And when I change
          something, I don’t want to wait for it.</p></blockquote>
        <figcaption className={attributionLook}>a trader</figcaption>
      </figure>
      <h4 className={headingLook}>The needs in it</h4>
      <dl className="quoted-terms">
        {needs.map(([words, need]) => <Fragment key={words}>
          <dt className="quoted-term paragraph italic">“{words}”</dt>
          <dd className="paragraph">{need}</dd>
        </Fragment>)}
      </dl>
    </section>
    <p className="sub-title">These needs are what we design for. None of them names an element yet.</p>
    <section className="what-this-tab-builds-on" aria-labelledby={buildsOnId}>
      <h3 id={buildsOnId} className={headingLook}>What this tab builds on</h3>
      <p className="paragraph">Most of what this table needs is already built, so this tab points to it and does not go
        through it again. The live feed and the trades are from the <TabLink to={DemoTopics.charts}>charts
          tab</TabLink>, and Maybe and <code className="monospaced">unions.someCaseOf</code> from
        its <DemoLink to={maybeTaughtAt}>Open a socket part</DemoLink>.
        The grip and its arrow keys are from the <DemoLink to={keyboardPart}>drag sort tab</DemoLink>. The
        popover, the top layer, and React with its component, state and event are from
        the <TabLink to={DemoTopics.zIndex}>z-index tab</TabLink>. So is reading what someone said for what it
        asks, from the z-index part <ZIndexPartLink part="lets-build-this-feature"/>, where each phrase becomes a clue
        that commits the build to an element. Here each phrase becomes a need, which names no element yet. A class
        and a dial are from the <TabLink to={DemoTopics.accordions}>accordions tab</TabLink>,
        and <DemoLink to={accordionParts.addressOf('the-measured-height')}><code
        className="monospaced">unions.caseOf</code></DemoLink> from its measured height part. What is new here is the
        table element, the store that keeps the table current, a drag inside a table, and a column that resizes.</p>
    </section>
  </>;
};
