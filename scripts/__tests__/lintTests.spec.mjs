import {RuleTester} from 'eslint';
import {tests} from '../lint/tests/index.mjs';

const tester = new RuleTester();

tester.run('no-double-of-ours', tests.rules['no-double-of-ours'], {
  valid: [
    {name: 'should accept a spy that listens to the console', code: "vi.spyOn(console, 'error');"},
    {name: 'should accept a scrollTo spy that records where the page went', code: "vi.spyOn(window, 'scrollTo').mockImplementation(record);"},
    {name: 'should accept a spy on the page\'s scrollTo', code: "vi.spyOn(window, 'scrollTo');"},
    {name: 'should accept a spy on an element\'s scrollTo', code: "vi.spyOn(Element.prototype, 'scrollTo');"},
    {name: 'should accept a value set on an object that isn\'t a prototype', code: 'store.count = 1;'},
    {name: 'should accept a property defined on an object that isn\'t a prototype', code: "Object.defineProperty(navigator, 'onLine', {});"}
  ],
  invalid: [
    {name: 'should refuse a spy on our own module', code: "vi.spyOn(store, 'get');", errors: [{messageId: 'spied'}]},
    {name: 'should refuse a spy on another window method', code: "vi.spyOn(window, 'matchMedia');", errors: [{messageId: 'spied'}]},
    {name: 'should refuse a spy on an element\'s layout read', code: "vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');", errors: [{messageId: 'spied'}]},
    {name: 'should refuse a spy on the clock', code: "vi.spyOn(Date, 'now');", errors: [{messageId: 'spied'}]},
    {name: 'should refuse a mock of a module', code: "vi.mock('react-router');", errors: [{messageId: 'mocked'}]},
    {name: 'should refuse a spy still being written', code: 'vi.spyOn();', errors: [{messageId: 'spied'}]},
    {name: 'should refuse a mock still being written', code: 'vi.mock();', errors: [{messageId: 'mocked'}]},
    {name: 'should refuse a module mocked on import', code: "vi.importMock('./store');", errors: [{messageId: 'mocked'}]},
    {name: 'should refuse a global stubbed', code: "vi.stubGlobal('fetch', vi.fn());", errors: [{messageId: 'mocked'}]},
    {name: 'should refuse a prototype method assigned', code: 'HTMLElement.prototype.getBoundingClientRect = () => ({});', errors: [{messageId: 'replaced'}]},
    {name: 'should refuse a prototype method defined', code: "Object.defineProperty(Node.prototype, 'blur', {});", errors: [{messageId: 'replaced'}]},
    {name: 'should refuse a console spy that silences what it hears', code: "vi.spyOn(console, 'warn').mockImplementation(() => {});", errors: [{messageId: 'silenced'}]},
    {name: 'should refuse a mock made later', code: "vi.doMock('./store');", errors: [{messageId: 'mocked'}]}
  ]
});

tester.run('parameterized-for-drift', tests.rules['parameterized-for-drift'], {
  valid: [
    {name: 'should accept a plain test', code: "test('reads', () => {});"},
    {name: 'should accept each on something that runs no test', code: 'rows.each(row => row);'}
  ],
  invalid: [
    {name: 'should refuse test.each', code: "test.each([1])('x', () => {});", errors: [{messageId: 'drift'}]},
    {name: 'should refuse it.each', code: "it.each([1])('x', () => {});", errors: [{messageId: 'drift'}]},
    {name: 'should refuse describe.each', code: "describe.each([1])('x', () => {});", errors: [{messageId: 'drift'}]},
    {name: 'should refuse test.for', code: "test.for([1])('x', () => {});", errors: [{messageId: 'drift'}]},
    {name: 'should refuse each behind a modifier', code: "test.concurrent.each([1])('x', () => {});", errors: [{messageId: 'drift'}]}
  ]
});

tester.run('devices-are-projects', tests.rules['devices-are-projects'], {
  valid: [
    {name: 'should accept a journey that turns script off', code: 'test.use({javaScriptEnabled: false});'},
    {name: 'should accept a journey that blocks service workers', code: "test.use({serviceWorkers: 'block'});"},
    {name: 'should accept use on something that runs no test', code: 'tool.use(iPhone);'}
  ],
  invalid: [
    {name: 'should refuse a journey pinned to a device', code: 'test.use(iPhone);', errors: [{messageId: 'pinned'}]},
    {name: 'should refuse a device taken from a loop', code: 'for (const {device} of readers) { test.describe(\'x\', () => { test.use(device); }); }', errors: [{messageId: 'pinned'}]},
    {name: 'should refuse a viewport set for a journey', code: 'test.use({viewport: {width: 390, height: 844}});', errors: [{messageId: 'pinned'}]},
    {name: 'should refuse touch set for a journey', code: 'test.use({hasTouch: true});', errors: [{messageId: 'pinned'}]},
    {name: 'should refuse a device spread into a journey\'s options', code: 'test.use({...iPhone, javaScriptEnabled: false});', errors: [{messageId: 'pinned'}]}
  ]
});

tester.run('tags-name-a-run', tests.rules['tags-name-a-run'], {
  valid: [
    {name: 'should accept a journey tagged with a device', code: "test('x', {tag: '@iPhone'}, () => {});"},
    {name: 'should accept a describe tagged with devices', code: "test.describe('x', {tag: ['@desktop', '@phoneSideways']}, () => {});"},
    {name: 'should accept a journey tagged with an engine', code: "test('x', {tag: '@webkit'}, () => {});"},
    {name: 'should accept a journey tagged with engines and a device', code: "test('x', {tag: ['@firefox', '@webkit', '@iPhone']}, () => {});"},
    {name: 'should accept a journey tagged for the site rendered by the server', code: "test('x', {tag: '@serverRendered'}, () => {});"},
    {name: 'should accept a journey with no options', code: "test('x', () => {});"},
    {name: 'should accept a tag on something that runs no test', code: "label('x', {tag: '@iphone'});"},
    {name: 'should accept a lone @ before a space in a title', code: "test('meet @ noon', () => {});"},
    {name: 'should accept a tag option given to a fixture, which declares no test', code: "test.extend({tag: 'reader'});"},
    {name: 'should accept a tag option given to configure, which declares no test', code: "test.describe.configure({tag: '@reader'});"},
    {name: 'should accept an @word in a step\'s title, which Playwright reads no tag from', code: "test.step('saves the @2x image', () => {});"}
  ],
  invalid: [
    {name: 'should refuse a misspelled device', code: "test('x', {tag: '@iphone'}, () => {});", errors: [{messageId: 'unknown'}]},
    {name: 'should refuse an unknown device among known ones', code: "test.describe('x', {tag: ['@desktop', '@tablet']}, () => {});", errors: [{messageId: 'unknown'}]},
    {name: 'should refuse the engine every journey runs in', code: "test('x', {tag: '@chromium'}, () => {});", errors: [{messageId: 'unknown'}]},
    {name: 'should refuse an engine no project runs', code: "test('x', {tag: '@safari'}, () => {});", errors: [{messageId: 'unknown'}]},
    {name: 'should refuse a list of tags with a hole in it', code: "test('x', {tag: [, '@firefox']}, () => {});", errors: [{messageId: 'unread'}]},
    {name: 'should refuse a tag held in a variable', code: "test('x', {tag: onAPhone}, () => {});", errors: [{messageId: 'unread'}]},
    {name: 'should refuse options held in a variable, which may hold a tag', code: "test('x', onAPhone, () => {});", errors: [{messageId: 'unread'}]},
    {name: 'should refuse options spread in, which may hold a tag', code: "test('x', {...onAPhone}, () => {});", errors: [{messageId: 'unread'}]},
    {name: 'should refuse a tag built in a template', code: "test('x', {tag: [`@${reader}`]}, () => {});", errors: [{messageId: 'unread'}]},
    {name: 'should refuse a tag written in a title', code: "test('a phone reader @iphone', () => {});", errors: [{messageId: 'titled'}]},
    {name: 'should refuse a tag written in a describe\'s title', code: "test.describe('a phone reader @iphone', () => {});", errors: [{messageId: 'titled'}]},
    {name: 'should refuse a tag written in a serial describe\'s title', code: "test.describe.serial('a phone reader @iphone', () => {});", errors: [{messageId: 'titled'}]},
    {name: 'should refuse a tag written in a template title', code: 'test(`an open part of ${build} @iphone`, () => {});', errors: [{messageId: 'titled'}]},
    {name: 'should refuse a tag that a template title builds from a reader', code: 'test(`a @${reader}`, () => {});', errors: [{messageId: 'titled'}]}
  ]
});

tester.run('no-skips', tests.rules['no-skips'], {
  valid: [
    {name: 'should accept a journey that runs', code: "test('x', {tag: '@webkit'}, () => {});"}
  ],
  invalid: [
    {name: 'should refuse a journey skipped where it is declared', code: "test.skip('x', () => {});", errors: [{messageId: 'skipped'}]},
    {name: 'should refuse a journey that skips itself as it runs', code: "test('x', () => { test.skip(browserName === 'webkit', 'why'); });", errors: [{messageId: 'skipped'}]},
    {name: 'should refuse a journey put off as broken', code: "test.fixme('x', () => {});", errors: [{messageId: 'skipped'}]},
    {name: 'should refuse a journey that skips itself through its info', code: "test('x', ({}, testInfo) => { testInfo.skip(); });", errors: [{messageId: 'skipped'}]},
    {name: 'should refuse a journey that skips itself through its info by another name', code: "test('x', ({}, info) => { info.skip(); });", errors: [{messageId: 'skipped'}]},
    {name: 'should refuse a journey that takes the skip out of its info', code: "test('x', ({}, {skip}) => { skip(); });", errors: [{messageId: 'skipped'}]},
    {name: 'should refuse a journey that skips itself through the info it asks for', code: 'test.info().skip();', errors: [{messageId: 'skipped'}]},
    {name: 'should refuse a group skipped', code: "test.describe.skip('x', () => {});", errors: [{messageId: 'skipped'}]}
  ]
});

tester.run('through-page-objects', tests.rules['through-page-objects'], {
  valid: [
    {name: 'should accept an act through a page object', code: 'chessGame.opensTheMenu(page);'},
    {name: 'should accept an expect on what a page object found', code: "expect(gameChat.lines(page)).toHaveText(['hi']);"},
    {name: 'should accept several promises awaited together', code: 'Promise.all([one, other]);'},
    {name: 'should accept a list of its own narrowed', code: "listed.filter(({name}) => name === 'react');"},
    {name: 'should accept an address opened', code: "page.goto('games/');"}
  ],
  invalid: [
    {name: 'should refuse a journey that finds by role', code: "page.getByRole('button', {name: 'Send'}).click();", errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that finds by text', code: "expect(page.getByText('Draw agreed.')).toBeVisible();", errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that looks inside what a page object found', code: "chessGame.movesCard(page).getByText('Draw agreed.');", errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that finds by selector', code: "page.locator('tbody tr');", errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that reaches into a frame', code: "page.frameLocator('iframe');", errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that picks the first of what a page object found', code: 'friendsTab.rows(page).first();', errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that picks the last', code: 'friendsTab.rows(page).last();', errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that picks one by its place', code: 'gallery.museumTabs.nth(2);', errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that takes every one apart', code: 'record.stories.all();', errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that narrows by text', code: "gallery.museumTabs.filter({hasText: 'Harvard'});", errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that narrows by what it named above', code: 'gallery.museumTabs.filter(harvard);', errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that narrows by a second thing found', code: 'gallery.museumTabs.and(gallery.open);', errors: [{messageId: 'past'}]},
    {name: 'should refuse a journey that takes one of two things found', code: 'gallery.museumTabs.or(gallery.walls);', errors: [{messageId: 'past'}]}
  ]
});
