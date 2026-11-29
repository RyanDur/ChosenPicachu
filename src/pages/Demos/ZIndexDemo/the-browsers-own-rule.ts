import {Line, lines} from '../Recipe';

export const theBrowsersOwnRule: Line[] = [
  '/* the browser’s own rule */',
  '[popover] {',
  '  position: fixed;',
  '  inset: 0;',
  '  width: fit-content;',
  '  height: fit-content;',
  '  margin: auto;',
  '}'
].map(lines.plain);
