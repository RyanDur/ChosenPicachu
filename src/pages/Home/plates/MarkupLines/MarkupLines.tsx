import {FC} from 'react';
import {Ink, markup} from './markup';
import {drawnPage} from '../drawnPage';

const inkClasses: Record<Ink, string> = {
  bracket: 'markup-bracket-filled',
  tag: 'markup-tag-filled',
  attribute: 'markup-attribute-filled',
  words: 'ink-filled'
};

export const MarkupLines: FC = () =>
  <g className="monospaced" fontSize={drawnPage.letterSize}>
    {drawnPage.markupLines.map((line, row) =>
      <text key={row} x={drawnPage.startOf(line)} y={drawnPage.baselineOf(row)} textLength={drawnPage.lengthOf(line)}
        lengthAdjust="spacingAndGlyphs">
        {markup.tokensOf(line).map(({ink, text}, at) => <tspan key={at} className={inkClasses[ink]}>{text}</tspan>)}
      </text>)}
  </g>;
