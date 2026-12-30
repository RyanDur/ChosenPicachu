import {Line, lines} from '@components/samples';

export const popoverDefaultRule: Line[] = [
  '/* the browser’s own rule */',
  '[popover] {',
  '  position: fixed;',
  '  inset: 0;',
  '  width: fit-content;',
  '  height: fit-content;',
  '  margin: auto;',
  '}'
].map(lines.plain);
