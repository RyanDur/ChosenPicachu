import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosPage} from '@pages/Demos/__test_support';
import {WorldNote} from '../WorldNote';

describe('the note beside the build choice', () => {
  test('with React chosen, says React renders the table and that the build carries from part to part', async () => {
    render(<TestApp at="/"><WorldNote/></TestApp>);

    expect(await demosPage.findSays(/^React builds and rebuilds this table/)).toHaveTextContent(
      /^React builds and rebuilds this table; the page you read is its render\. The build you choose carries from part to part\.$/);
  });

  test('with Vanilla chosen, says the table stands in its own document and that the build carries from part to part', async () => {
    render(<TestApp at="/?demos-world=vanilla"><WorldNote/></TestApp>);

    expect(await demosPage.findSays(/^The table stands in its own document/)).toHaveTextContent(
      /^The table stands in its own document: markup, style sheet, and script, no framework\. The build you choose carries from part to part\.$/);
  });
});
