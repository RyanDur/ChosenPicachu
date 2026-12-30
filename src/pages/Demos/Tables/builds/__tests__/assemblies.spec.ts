import {arrangedColumnsAssembly} from '../ArrangedColumnsTable/vanilla/arrangedColumnsAssembly';
import {arrangedRowsAssembly} from '../ArrangedRowsTable/vanilla/arrangedRowsAssembly';
import {liveTableAssembly} from '../LiveTable/vanilla/liveTableAssembly';
import {orderedRowsAssembly} from '../OrderedRowsTable/vanilla/orderedRowsAssembly';
import {stillTableAssembly} from '../StillTable/vanilla/stillTableAssembly';
import {widenedColumnsAssembly} from '../WidenedColumnsTable/vanilla/widenedColumnsAssembly';
import indexCss from '../../../../../index.css?raw';

const styleSheets = import.meta.glob<string>('../../../../../styles/*.css', {query: '?raw', import: 'default', eager: true});

const named = (path: string): string => path.slice(path.lastIndexOf('/') + 1);

const manifest = [...indexCss.matchAll(/@import "styles\/(.+?)";/g)].map(([, name]) => name);

describe('the cascade in index.css', () => {
  it('no sheet in styles/ is orphaned from the cascade', () => {
    Object.keys(styleSheets).map(named).forEach(name => expect(manifest).toContain(name));
  });
});

// eslint-disable-next-line tests/parameterized-for-drift -- six parts' frames each keep a list of sheets, which drift
describe.each([
  {part: 'part 4', assembly: stillTableAssembly},
  {part: 'part 5', assembly: liveTableAssembly},
  {part: 'part 6', assembly: arrangedColumnsAssembly},
  {part: 'part 7', assembly: arrangedRowsAssembly},
  {part: 'part 8', assembly: orderedRowsAssembly},
  {part: 'part 9', assembly: widenedColumnsAssembly}
])('the assembly of $part’s frame', ({assembly}) => {
  it('no sheet rides the cascade twice', () => {
    const names = assembly.sheets.map(({name}) => name);
    expect(new Set(names).size).toBe(names.length);
    const everything = assembly.sheets.map(({css}) => css).join('\n');
    expect(everything.match(/(?:^|[,{}])\s*\.off-screen\s*\{/gm)).toHaveLength(1);
  });

  it('no import survives into the frame', () => {
    const everything = assembly.sheets.map(({css}) => css).join('\n');
    expect(everything.match(/@import/g)).toBeNull();
  });

  it('the cascade follows index.css into the frame', () => {
    expect(manifest.length).toBeGreaterThan(0);
    manifest.forEach(name => expect(assembly.sheets.map(({name: sheetName}) => sheetName)).toContain(name));
  });

  const document = () =>
    assembly.document(
      {tradeFeed: 'wss://feed.test/', tradeHistory: 'http://history.test', tradeProduct: 'BTC-USD'});

  it('the document carries the whole cascade', () => {
    assembly.sheets.forEach(({css}) => expect(document()).toContain(css));
    expect(document()).toContain('::view-transition-group(*)');
    expect(document()).not.toContain('@import');
  });

  it('the document carries its environment', () => {
    expect(document()).toContain('"tradeFeed":"wss://feed.test/"');
  });
});
