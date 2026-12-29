import {FC} from 'react';
import type {World} from '../../readerSettings';
import {useControls} from '../../readerSettings/useControls';

const worldCopy: Record<World, string> = {
  react: 'React builds and rebuilds this table; the page you read is its render.',
  vanilla: 'The table stands in its own document: markup, style sheet, and script, no framework.'
};

export const WorldNote: FC = () =>
  <p className="paragraph">{worldCopy[useControls().world]} The build you choose carries from part to part.</p>;
