import {FC} from 'react';
import {Snippet, lines, carve} from '@components/samples';
import {MdnLink} from '@components/MdnLink';
import {TopLayerExhibit} from './TopLayerExhibit';
import exhibitSource from './TopLayerExhibit/TopLayerExhibit.tsx?sample';
import menuCss from '@components/Menu/Menu.css?sample';
import placementCss from '../../../../styles/placement.css?sample';
import surfaceCss from '../../../../styles/surface.css?sample';
import bannersSource from '@banners/Banners/Banners.tsx?sample';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '@pages/Demos/Charts/partPages';
import {PartLink} from '../partLinks';
import '../../Passages.css';

const workspaceAddress = chartsBook.address(chartsBook.workspacePart);

export const TopLayerPart: FC = () => <>
  <TopLayerExhibit/>
  <ol className="passages raised-card padded">
    <li className="passage">
      <p className="paragraph">React is the library this site’s script is written in. A component is a function that
        writes a piece of the page from what it is given, and writes it again when what it holds changes; what it
        holds and renders from is its state.</p>
    </li>
    <li className="passage">
      <p className="paragraph">What a component writes is still an element: a button it renders is a button, with the
        keys and the role that come with it, and its look still comes from the style sheet.</p>
    </li>
    <li className="passage">
      <p className="paragraph">The button names its list with popovertarget, and the list is
        marked <MdnLink path="Web/HTML/Global_attributes/popover">popover</MdnLink>, both part of
        the <MdnLink path="Web/API/Popover_API">Popover API</MdnLink>. With that, the browser opens and closes it with
        no script, closes it on Escape or a click outside it, and gives focus back to the button when focus was in the
        list. Each choice is a button that closes the list with popovertargetaction set to hide.</p>
      <Snippet label="HTML" lines={carve.between(exhibitSource, '<button type="button"', '</ul>')}/>
    </li>
    <li className="passage">
      <p className="paragraph">The site’s other menus are built from one component, Menu, which writes a menu element.
        Inside it, each choice is an li, which is one item of a list, holding a button or a link.
        The period menu in the <DemoLink to={workspaceAddress}>Charts tab’s workspace</DemoLink> is built this way,
        so you can press one there. This list is not a Menu, because Menu places its list under the
        button, and this exhibit places its list only against the window.</p>
      <p className="paragraph">Each choice’s button
        wears <code className="monospaced">choosable</code>, the site’s shared class for a choice in a menu. I leave a
        menu’s look to the page that uses it.</p>
      <Snippet label="CSS" lines={carve.unit(surfaceCss, '.choosable')}/>
    </li>
    <li className="passage">
      <p className="paragraph">The button that opens the list carries a tabIndex of 0, as its sample shows, and so
        does each choice in the list. That is the HTML
        attribute <MdnLink path="Web/HTML/Global_attributes/tabindex">tabindex</MdnLink>, spelled the way
        React spells it. A tabindex of 0 asks the browser to stop on the element when
        Tab moves focus. A button stops Tab by itself in most browsers, but by default Safari moves Tab only to text
        fields and to elements that ask for it.</p>
      <Snippet label="HTML" lines={carve.between(exhibitSource, '<button type="button" tabIndex={0} id={sortById}', '</button>')}/>
    </li>
    <li className="passage">
      <p className="paragraph">Script adds one thing, and it waits for an event. An event is the browser telling the
        page that something happened, such as a click, a key or a popover opening, and script can ask to hear it. When
        the reader ticks or clears the checkbox, or picks a place for the list, the browser sends a change event. The
        address holds both choices, so a copied link opens with card one raised or the list placed. Script writes
        demos-card-one-z and demos-list-at into the address, and the exhibit reads its words from there.</p>
    </li>
    <li className="passage">
      <p className="paragraph">With the old way, any card around the menu that forms a stacking context traps it, as
        card A’s list in <PartLink part="what-else-forms-a-stacking-context"/> shows, and script has to open it, close
        it and watch for clicks outside. The new way costs placement. A list in the top
        layer is placed against the window, not its card, so it no longer sits under its button by itself.</p>
    </li>
    <li className="passage">
      <p className="paragraph">The site’s Menu component places a menu
        with <MdnLink path="Web/CSS/position-area">position-area</MdnLink>, below the button that opened it or above it
        when there is no room below. The names after <code className="monospaced">flip-block</code> in <code
        className="monospaced">position-try-fallbacks</code> are two more places to try, and
        the <code className="monospaced">@position-try</code> rules define them: the foot of the window, then the
        middle, no taller than the window. There <code className="monospaced">overflow: auto</code> lets the reader
        scroll to the choices that don’t fit. Where a browser has no position-area, it centers the menu on the screen.
        The period menu in the <DemoLink to={workspaceAddress}>Charts tab’s workspace</DemoLink> is placed this way.
        In the style sheet the placement sits under <code className="monospaced">&amp;[popover]</code>, which reads as
        a menu that is also a popover. The placement is measured from an anchor, and a popover’s anchor is the button
        that opened it. A menu that is not a popover gets no anchor from the button that opens it, so
        the rule leaves
        that menu out.</p>
      <Snippet label="CSS" lines={[
        ...carve.between(menuCss, '.menu {', '--in-the-middle-of-the-window;'), lines.blank,
        ...carve.unit(placementCss, '@position-try --at-the-foot-of-the-window {'), lines.blank,
        ...carve.unit(placementCss, '@position-try --in-the-middle-of-the-window {'), lines.blank,
        ...carve.unit(menuCss, '@supports not (position-area: block-end) {')
      ]}/>
    </li>
    <li className="passage">
      <p className="paragraph">The site’s own banner sets no z-index. It is a popover, so the browser shows it in the
        top layer, above every stacking context on the page. No z-index on the page is compared with it.</p>
      <Snippet label="HTML"
        lines={carve.between(bannersSource, '<section id="banners"', "className={classes.of('banners unfilled top center'")}/>
    </li>
  </ol>
</>;
