import {FC} from 'react';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../../tutorial/AnnotatedListing';
import {InkedLines} from '@components/samples/InkedLines';
import {listingLines} from './listingLines';
import {listingNotes} from './listingNotes';

const {neverChanges} = listingNotes;

export const ShapeCssListing: FC = () =>
  <AnnotatedListing heading={listingHeadings.styleSheet}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '.shape {',
        '  transform-box: fill-box;',
        '  transform-origin: 0 100%;'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The stretch grows from one corner. <code
        className="monospaced">fill-box</code> makes that the shape’s own corner, and <code
        className="monospaced">0 100%</code> is its bottom left.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '  transform:',
        '    translate(var(--shape-x),',
        '              var(--shape-foot))',
        '    scale(var(--shape-width),',
        '          var(--shape-height));'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>Stretches the unit rect to its size, then moves its corner to its place. It
        reads the four custom properties each shape carries on its style attribute.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>When the properties change, the browser slides the bar to its new place and
        size over 300 milliseconds.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '.side-face { fill: var(--side-face); }',
        '.side-wall { fill: var(--side-wall); }'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The side class on the group sets two colors, and the face and the wall each
        take theirs.</PieceNote>
    </li>
  </AnnotatedListing>;
