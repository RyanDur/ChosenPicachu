import {FC} from 'react';
import {carve, lines, Snippet} from '@components/samples';
import {MdnLink} from '@components/MdnLink';
import {StepCode, Step, StepHeading, StepWords} from '../tutorial';
import {Story} from '../tutorial/Story';
import {PartLink} from './PartLink';
import {PartTermLink} from './PartTermLink';
import bannersSource from '@banners/Banners/Banners.tsx?sample';
import providerSource from '@banners/BannerNewsProvider.tsx?sample';
import bannersCss from '@banners/Banners/Banners.css?sample';
import placementCss from '../../../styles/placement.css?sample';
import surfaceCss from '../../../styles/surface.css?sample';
import typographyCss from '../../../styles/typography.css?sample';

export const TopLayerRecipe: FC = () => <Story titleId="news-top-story"
  can="The user sees the news over the page"
  soThat="no stacking context can bury the news">
  <p className="approach paragraph">I could give the banner a huge z-index. But a z-index counts only inside its own
    stacking context, the term taught in <PartLink part="why-9999-still-loses"/>. An element around the banner forms a
    stacking context by the
    ways <PartLink part="what-else-forms-a-stacking-context"/> shows. <code className="monospaced">position:
      fixed</code>, which pins the banner to the window, does not lift it out of that context,
    as <PartLink part="why-a-fixed-banner-still-loses"/> shows. Inside that context, the banner’s 9999 is compared with
    nothing outside it. So I make the panel a popover. The browser shows a popover in the top layer, above every
    stacking context on the page, so no z-index on the page is ever compared with it. The top layer stacks in the order
    things are shown, so a menu opened after the banner goes over it.</p>
  <ol className="steps" aria-label="the steps">
    <Step className="shadow-badge-before">
      <StepHeading title="Make the panel a popover"/>
      <StepWords>
        <p className="step-want paragraph quietly-said">A bigger number does not get the banner out of a stacking
          context. The banner has to sit above every context on the page, in the top layer.</p>
        <p className="step-says paragraph">The panel is a section written once, at the root of the site. Its role
          is <MdnLink path="Web/Accessibility/ARIA/Reference/Roles/alert_role">alert</MdnLink>, so a screen reader
          announces what arrives without being asked. Like the exhibit’s banner, it
          is <code className="monospaced">popover="manual"</code>, and showing it closes no other popover, so a menu
          the reader has open stays open.</p>
        <p className="step-says paragraph">A modal dialog shown after the banner goes over it, and makes the rest of the
          page take no clicks, the banner included. So while a modal is open, the panel is hidden, and it shows again
          when the dialog closes. <code className="monospaced">:modal</code> matches a dialog shown as a modal,
          and <code className="monospaced">:root:has(:modal)</code> matches the page while it holds one.</p>
      </StepWords>
      <StepCode>
        <Snippet label="HTML" lines={[
          ...carve.markup(bannersSource, '<section id="banners"', '</section>')
        ]}/>
        <Snippet label="CSS" lines={carve.unit(bannersCss, ':root:has(:modal) .banners {')}/>
      </StepCode>
    </Step>
    <Step className="shadow-badge-before">
      <StepHeading title="Show it when there is news"/>
      <StepWords>
        <p className="step-want paragraph quietly-said">The panel should be there when news arrives, and gone when
          the last of it is dismissed.</p>
        <p className="step-says paragraph">The site keeps its banners in
          a <PartTermLink part="why-the-popover-wins">React</PartTermLink> context, a value React hands to every
          component inside it. It has nothing to do with the stacking contexts above; the two only share the word.</p>
        <p className="step-says paragraph">To dispatch is to hand the context an action, a record of what happened. A
          component raises a banner by dispatching one that says a message arrived. The dismiss button dispatches one
          that marks the banner leaving, and the panel lowers it once it has slid away and the gap it left has closed.
          The panel reads the banners from the context and is written only while there is at least one. No button opens
          this popover, so script shows it. The panel’s ref is a function React calls with the element once it is
          written, and it shows the panel with <code className="monospaced">showPopover()</code>.</p>
        <p className="step-says paragraph"><code className="monospaced">has</code> comes from sand, a small library of
          helpers the site uses for values that may be missing. Given the list of banners, it answers whether the list
          holds any.</p>
      </StepWords>
      <StepCode>
        <Snippet label="TS" lines={[
          ...carve.unit(providerSource, 'export const BannerNewsProvider'), lines.blank,
          ...carve.unit(bannersSource, 'const raisedOverThePage'), lines.blank,
          ...carve.between(bannersSource, 'return has(banners)', "className={classes.of('banners unfilled top center'")
        ]}/>
      </StepCode>
    </Step>
    <Step className="shadow-badge-before">
      <StepHeading title="Place the panel with two class names"/>
      <StepWords>
        <p className="step-want paragraph quietly-said">The panel at the top of the window, centered, with no
          arithmetic: auto margins put it there.</p>
        <p className="step-says paragraph">The browser’s own rule for a popover gives it a fixed position, inset: 0 and
          a size that fits its content. inset: 0 lets the panel reach each edge of the window, and it takes only the
          room its content needs. The site’s reset sets every section’s margins to 0, so the banner’s own two classes
          place it: <code className="monospaced">top</code> and <code className="monospaced">center</code>.</p>
        <p className="step-says paragraph">On this page <code className="monospaced">margin-block</code> is the margins
          above and below the panel, and <code className="monospaced">margin-inline</code> is the ones to its left and
          right. <code className="monospaced">top</code> sets the margin above the panel to a gap and the one below to
          auto, so the auto margin takes the spare room and the panel holds to the top
          edge. <code className="monospaced">center</code> sets the margins to its left and right to auto, so the two
          share the spare room and the panel sits in the center.</p>
        <p className="step-says paragraph">The sample is the component’s line: it writes the two class names, top and
          center, itself. The class unfilled clears the background the browser gives a popover. overflow: visible undoes
          the popover’s own overflow: auto, so a banner can slide in from past the panel’s edge.</p>
      </StepWords>
      <StepCode>
        <Snippet label="HTML"
          lines={carve.between(bannersSource, '<section id="banners"', "className={classes.of('banners unfilled top center'")}/>
        <Snippet label="CSS" lines={[
          lines.plain('/* part of the browser’s own rule for a popover */'),
          lines.plain('[popover] {'),
          lines.plain('  position: fixed;'),
          lines.plain('  inset: 0;'),
          lines.plain('  width: fit-content;'),
          lines.plain('  height: fit-content;'),
          lines.plain('  margin: auto;'),
          lines.plain('  overflow: auto;'),
          lines.plain('  background-color: Canvas;'),
          lines.plain('}'), lines.blank,
          ...carve.between(bannersCss, '.banners {', 'max-inline-size: min(60ch'), lines.blank,
          ...carve.unit(bannersCss, '.top {'), lines.blank,
          ...carve.unit(placementCss, '.center {')
        ]}/>
      </StepCode>
    </Step>
    <Step className="shadow-badge-before">
      <StepHeading title="Style each banner"/>
      <StepWords>
        <p className="step-want paragraph quietly-said">A banner is read at a glance, by someone busy with something
          else.</p>
        <p className="step-says paragraph">Each message sits in a paragraph with the class news. Its look comes from
          classes shared across this site: field for the background, rounded-corners, floating for the shadow, alarm-ink
          for the message’s color, and hairline-outline for a thin border in that color. The dismiss button is a square
          of fixed size that does not shrink when the message is long. Its look is shared classes too: borderless and
          unfilled take off the browser’s own button border and ground, glyph-icon sets the × at the size the site’s
          icons are drawn, and muted-ink grays it.</p>
      </StepWords>
      <StepCode>
        <Snippet label="CSS" lines={[
          ...carve.unit(bannersCss, '.news {'), lines.blank,
          ...carve.unit(surfaceCss, '.field {'), lines.blank,
          ...carve.unit(surfaceCss, '.rounded-corners {'), lines.blank,
          ...carve.unit(surfaceCss, '.floating {'), lines.blank,
          ...carve.unit(surfaceCss, '.alarm-ink {'), lines.blank,
          ...carve.unit(surfaceCss, '.hairline-outline {'), lines.blank,
          ...carve.unit(bannersCss, '.dismiss {'), lines.blank,
          ...carve.unit(surfaceCss, '.borderless {'), lines.blank,
          ...carve.unit(surfaceCss, '.unfilled {'), lines.blank,
          ...carve.unit(typographyCss, '.glyph-icon {'), lines.blank,
          ...carve.unit(surfaceCss, '.muted-ink {')
        ]}/>
      </StepCode>
    </Step>
  </ol>
</Story>;
