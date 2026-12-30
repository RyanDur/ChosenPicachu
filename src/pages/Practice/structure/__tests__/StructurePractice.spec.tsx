import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {Paths, repository} from '@navigation';
import {demosAt} from '@pages/Demos/__test_support';
import {recordAddress} from '@pages/Record';
import {practicePage} from '@pages/Practice/__test_support/practicePage';

const leftOnStructure = '?practice-place=structure';

const tableOfContents = 'The page’s table of contents. Each landmark, with its element and, where it has one, its name. ' +
  'The tabs’ nav sits inside main, and the banners’ section comes last on the page. On a phone, the pages and ' +
  'feedback section and the tabs show at the foot, and the site’s nav opens from Menu.';

describe('the Structure practice tab', () => {
  test('should head the Structure tab’s parts, each title stating the part’s answer', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.partHeadings()).toEqual([
      'What organizing markup has to solve',
      'The skeleton, and a name where a landmark repeats',
      'From the content to the element',
      'Components, one behavior each',
      'ARIA last',
      'The styles-off test'
    ]);
  });

  test('should send the elements the content asks for to their MDN pages, and semantic markup to the 2014 moment', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linksUnder('From the content to the element')).toEqual(expect.arrayContaining([
      ['search', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/search'],
      ['progress', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress'],
      ['output', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output'],
      ['October 2014 moment', practicePage.leftFrom('structure', recordAddress.ofMoment('html5SaysIt'))]
    ]));
  });

  test('should send each platform element the walk names to its MDN page', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linksUnder('From the content to the element')).toEqual(expect.arrayContaining([
      ['details', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details'],
      ['dialog', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog'],
      ['popover', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/popover'],
      ['form', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form'],
      ['output', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output'],
      ['fieldset', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset'],
      ['legend', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/legend'],
      ['scope', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th#scope'],
      ['Invoker commands', 'https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API']
    ]));
  });

  test('should send the split between what happened and what is true to the Behavior tab', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linkUnder('From the content to the element', 'Behavior tab')).toHaveAttribute('href', practicePage.address('behavior'));
  });

  test('should send the quotation of html-validate’s loosened id rule to the accessibility journey', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linkUnder('The styles-off test', /^“React's server render names its own script/))
      .toHaveAttribute('href', repository.file('e2e/a11y.e2e.ts'));
  });

  test('should send the quotation on how a test finds things to the rules for tests', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linkUnder('The styles-off test', /^“Tests find what a reader finds/)).toHaveAttribute('href', repository.file('.claude/rules/tests.md'));
  });

  test('should send readingOrder.breaks to its file', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linkUnder('The styles-off test', 'readingOrder.breaks'))
      .toHaveAttribute('href', repository.file('src/__test_support/readingOrder.ts'));
  });

  test('should send the quotation of stylelint’s message on an obsolete element to stylelint.config.cjs', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linkUnder('The styles-off test', /^“obsolete element/)).toHaveAttribute('href', repository.file('stylelint.config.cjs'));
  });

  test('should send the popover menu that carries no role to the z-index page that shows it', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linkUnder('ARIA last', 'Why the popover wins')).toHaveAttribute('href', demosAt('z-index/why-the-popover-wins', leftOnStructure));
  });

  test('should send the pile’s Expand button to the z-index page that draws the pile', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linkUnder('ARIA last', 'Why Third is on top')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', leftOnStructure));
  });

  test('should send each part of the drag-sortable table to its source, and the menu to the z-index page that builds it', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linksUnder('Components, one behavior each')).toEqual(expect.arrayContaining([
      ['RowGrip', `${Paths.repo}/blob/main/src/components/DragSortableTable/RowHeader/RowGrip/RowGrip.tsx`],
      ['ResizeHandle', `${Paths.repo}/blob/main/src/components/DragSortableTable/ResizeHandle/ResizeHandle.tsx`],
      ['SortMenu', `${Paths.repo}/blob/main/src/components/DragSortableTable/SortMenu.tsx`],
      ['DraggableColumn', `${Paths.repo}/blob/main/src/components/DragSortableTable/DraggableColumn.tsx`],
      ['Why the popover wins', demosAt('z-index/why-the-popover-wins', leftOnStructure)]
    ]));
  });

  test('should set the plain trades header cell beside the lines in the React build that write the same cell', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    const plainCell = practicePage.sample('WidenedColumnsTable/vanilla/widened-columns-table.html on GitHub', '…ascending, descending and reset…');

    expect(practicePage.sampleAfter(plainCell))
      .toBe(practicePage.sample('WidenedColumnsTable/WidenedColumnsTable.tsx on GitHub', '<DraggableColumn column="trades"'));
  });

  test('should send custom elements to the concert’s paragraph on them, and the first rule of ARIA to Using ARIA', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linksUnder('Components, one behavior each')).toEqual(expect.arrayContaining([
      ['concert', practicePage.leftFrom('structure', `${Paths.record}#custom-elements`)],
      ['“If you can use a native HTML element or attribute with the semantics and behavior you require already built in, instead of re-purposing an element and adding an ARIA role, state or property to make it accessible, then do so.”', 'https://www.w3.org/TR/using-aria/']
    ]));
  });

  test('should send each of the four needs WCAG names to its Understanding page, and identity to none', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linksInDefinitionOf('Meaning')).toEqual([['1.3.1, Info and Relationships', 'https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html']]);
    expect(practicePage.linksInDefinitionOf('Order')).toEqual([['1.3.2, Meaningful Sequence', 'https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html']]);
    expect(practicePage.linksInDefinitionOf('Names')).toEqual([
      ['2.4.6, Headings and Labels', 'https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html'],
      ['2.4.1, Bypass Blocks', 'https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html']
    ]);
    expect(practicePage.linksInDefinitionOf('Behavior')).toEqual([['4.1.2, Name, Role, Value', 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html']]);
    expect(practicePage.linksInDefinitionOf('Identity')).toEqual([]);
  });

  test('should send the survey figure and the survey’s own words to WebAIM’s tenth survey', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linksUnder('What organizing markup has to solve')).toEqual(expect.arrayContaining([
      ['WebAIM’s tenth survey', 'https://webaim.org/projects/screenreadersurvey10/'],
      ['“navigate through the headings on the page”', 'https://webaim.org/projects/screenreadersurvey10/']
    ]));
  });

  test('should send the rule for naming landmarks to the Authoring Practices, and the landmark elements to the 2004 moment', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linksUnder('The skeleton, and a name where a landmark repeats')).toEqual(expect.arrayContaining([
      ['Authoring Practices', 'https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/'],
      ['“If a specific landmark role is used more than once on a page, provide each instance of that landmark with a unique label.”', 'https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/'],
      ['2004 moment', practicePage.leftFrom('structure', recordAddress.ofMoment('browsersTakePen'))]
    ]));
  });

  test('should cite the z-index part that builds the banners’ role', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.linksUnder('The skeleton, and a name where a landmark repeats')).toEqual(expect.arrayContaining([
      ['Let’s build this feature', demosAt('z-index/lets-build-this-feature', leftOnStructure)]
    ]));
  });

  test('should draw the page’s table of contents once, under its caption', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.drawingsIn(tableOfContents)).toHaveLength(1);
  });

  test('should keep the table of contents’ drawing from a screen reader', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.imagesHeardIn(tableOfContents)).toEqual([]);
  });

  test('should open the Structure tab from its address', async () => {
    render(<TestApp at={practicePage.address('structure')}/>);

    expect(await practicePage.arrivedOn('Structure')).toBeInTheDocument();
    expect(practicePage.currentTab()).toBe('Structure');
  });

  test('should send the div’s “last resort” to the HTML standard and “No ARIA is better than bad ARIA” to MDN', async () => {
    render(<TestApp at={Paths.practice}/>);
    await practicePage.arrivedOn('Structure');

    expect(practicePage.link(/of last resort, for when no other element is suitable/))
      .toHaveAttribute('href', 'https://html.spec.whatwg.org/multipage/grouping-content.html#the-div-element');
    expect(practicePage.link(/No ARIA is better than bad ARIA/))
      .toHaveAttribute('href', expect.stringContaining('developer.mozilla.org'));
  });
});
