import {FC} from 'react';
import {AnnotatedListing, listingHeadings, PieceNote} from '../../../tutorial/AnnotatedListing';
import {InkedLines} from '@components/samples/InkedLines';
import {listingLines, listingNotes} from '../listing';

const {neverChanges} = listingNotes;

export const CssListing: FC = () =>
  <AnnotatedListing heading={listingHeadings.styleSheet}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '@property --explode-x {', '  syntax: \'<length>\';', '  inherits: true;', '  initial-value: 0px;', '}',
        '@property --explode-y {', '  syntax: \'<length>\';', '  inherits: true;', '  initial-value: 0px;', '}',
        '@property --turn {', '  syntax: \'<angle>\';', '  inherits: true;', '  initial-value: 0deg;', '}',
        '@property --swing {', '  syntax: \'<angle>\';', '  inherits: true;', '  initial-value: -180deg;', '}'
      ])}/></code></pre>
      <PieceNote when={neverChanges}><code className="monospaced">@property</code> is a rule that gives a custom
        property a type and a starting value. Here it gives one to each the markup sets: the turn and the swing are
        angles, and the push out from the center is two lengths. Before the markup sets them, a wedge sits unturned at
        the center.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '.tilted-pie {',
        '  transform: scaleY(0.82);',
        '}'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>Squashes the whole drawing to 82% of its height, which tilts the circle away
        from us.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '.wedge {',
        '  transform: translate(',
        '    var(--explode-x),',
        '    var(--explode-y));',
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>Pushes each wedge a little way out from the center. This piece and the two below
        each carry the same transition line: when the split changes, the browser moves each to its new place over 300
        milliseconds.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '.spin {',
        '  transform: rotate(var(--turn));',
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>Turns the wedge about the center of the circle.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '.half {',
        '  transform-box: fill-box;',
        '  transform-origin: left center;',
        '  transform: rotate(var(--swing));',
        '  transition: transform 300ms ease-out;',
        '}'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>Swings the half disc about the middle of its straight edge. <code
        className="monospaced">fill-box</code> makes the origin the half disc’s own box, and <code
        className="monospaced">left center</code> is the middle of its left edge, which is the center of the
        circle.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="CSS" lines={listingLines.plain([
        '.side-face { fill: var(--side-face); }',
        '.side-wall { fill: var(--side-wall); }'
      ])}/></code></pre>
      <PieceNote when={neverChanges}>The side class on the wedge sets two colors, and the face and the wall each take
        theirs.</PieceNote>
    </li>
  </AnnotatedListing>;
