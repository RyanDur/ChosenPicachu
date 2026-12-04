import {Line, lines} from '@pages/Demos/Recipe';

const letters: readonly string[] = ['A', 'B', 'C'];

const markup: Line[] = [
  lines.plain('<ol>'),
  ...letters.map(letter => lines.plain(`  <li draggable="true">${letter}</li>`)),
  lines.plain('</ol>')
];

export const threeItems = {letters, markup};
