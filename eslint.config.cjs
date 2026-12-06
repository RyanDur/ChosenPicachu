const stylistic = require('@stylistic/eslint-plugin');
const parser = require('@babel/eslint-parser');
const testingLibrary = require('eslint-plugin-testing-library');
const playwright = require('eslint-plugin-playwright');
const {classes} = require('./scripts/lint/classes.mjs');
const {structure} = require('./scripts/lint/structure.mjs');
const {bareInlineCode} = require('./scripts/lint/inline-code.mjs');
const {wrap} = require('./scripts/lint/wrap.mjs');
const {page} = require('./scripts/lint/page.mjs');
const {modules} = require('./scripts/lint/modules.mjs');
const {components} = require('./scripts/lint/components.mjs');
const {prose} = require('./scripts/lint/prose.mjs');
const {elements} = require('./scripts/lint/elements.mjs');
const {tests} = require('./scripts/lint/tests.mjs');

const lookInAJourney = 'a journey tests what a reader does and meets, and a computed style is a look, which is the designer’s measurement (AGENTS.md); e2e/looks reads looks';
const readByLocators = 'a journey reads the page through locators and web-first assertions, as Playwright’s best practices ask; what only the browser draws is the lead’s hand check (AGENTS.md)';
const looksRefused = ['getComputedStyle', 'computedStyleMap', 'toHaveCSS']
  .map(property => ({property, message: lookInAJourney}));
const readsWithAReason = [
  'e2e/__test_support/dragover-heard.ts', 'e2e/__test_support/hydration.ts', 'e2e/__test_support/lists.ts',
  'e2e/__test_support/scrolling.ts',
  'e2e/__test_support/whole-on-top.ts'
];
const owedFileNames = [
  'e2e/__test_support/address-trail.ts',
  'e2e/__test_support/banner-edge.ts',
  'e2e/__test_support/banner-windows-edge.ts',
  'e2e/__test_support/dialog-exhibit.ts',
  'e2e/__test_support/drag-sort.ts',
  'e2e/__test_support/dragover-heard.ts',
  'e2e/__test_support/drawing-reads.ts',
  'e2e/__test_support/fold-journeys.ts',
  'e2e/__test_support/history-writes.ts',
  'e2e/__test_support/in-the-window.ts',
  'e2e/__test_support/join-the-past.ts',
  'e2e/__test_support/landing-list.ts',
  'e2e/__test_support/menu-beside.ts',
  'e2e/__test_support/part-foot.ts',
  'e2e/__test_support/parts-panel.ts',
  'e2e/__test_support/pointer-carry.ts',
  'e2e/__test_support/popover-exhibit.ts',
  'e2e/__test_support/table-worlds.ts',
  'e2e/__test_support/tutorial-tables.ts',
  'e2e/__test_support/whole-on-top.ts',
  'e2e/__test_support/z-index.ts',
  'e2e/accordion-parts.e2e.ts',
  'e2e/accordions-measured.e2e.ts',
  'e2e/carried-choices.e2e.ts',
  'e2e/carried-home.e2e.ts',
  'e2e/chart-chooser.e2e.ts',
  'e2e/chart-parts.e2e.ts',
  'e2e/column-told.e2e.ts',
  'e2e/demo-controls.e2e.ts',
  'e2e/demo-tabs.e2e.ts',
  'e2e/drag-sort-land.e2e.ts',
  'e2e/drag-sort-order.e2e.ts',
  'e2e/drag-sort-room.e2e.ts',
  'e2e/drag-sort.e2e.ts',
  'e2e/eager-pace.e2e.ts',
  'e2e/fits-the-view.e2e.ts',
  'e2e/frame-drag.e2e.ts',
  'e2e/group-trades-into-buckets.e2e.ts',
  'e2e/header-controls.e2e.ts',
  'e2e/join-the-past.e2e.ts',
  'e2e/live-table.e2e.ts',
  'e2e/looks/no-glide-on-load.looks.ts',
  'e2e/moved-pages.e2e.ts',
  'e2e/nav-rail.e2e.ts',
  'e2e/parts-panel.e2e.ts',
  'e2e/practice-behavior.e2e.ts',
  'e2e/practice-drawings.e2e.ts',
  'e2e/practice-signposts.e2e.ts',
  'e2e/resize-reports.e2e.ts',
  'e2e/site-menu.e2e.ts',
  'e2e/still-table.e2e.ts',
  'e2e/table-parts.e2e.ts',
  'e2e/table-tutorials.e2e.ts',
  'e2e/table-worlds.e2e.ts',
  'e2e/tables-before-script.e2e.ts',
  'e2e/the-workspace.e2e.ts',
  'e2e/tutorial-tables.e2e.ts',
  'e2e/z-index-banner-edge.e2e.ts',
  'e2e/z-index-banner.e2e.ts',
  'e2e/z-index-build-banner.e2e.ts',
  'e2e/z-index-build-menu.e2e.ts',
  'e2e/z-index-clearfix.e2e.ts',
  'e2e/z-index-dialog.e2e.ts',
  'e2e/z-index-forms-context.e2e.ts',
  'e2e/z-index-nesting.e2e.ts',
  'e2e/z-index-parts.e2e.ts',
  'e2e/z-index-popover.e2e.ts',
  'e2e/z-index-position.e2e.ts',
  'e2e/z-index.e2e.ts',
  'scripts/__tests__/frame-css.spec.mjs',
  'scripts/__tests__/imports-like-vite.spec.mjs',
  'scripts/__tests__/lighthouse-summary.spec.mjs',
  'scripts/__tests__/lint-classes.spec.mjs',
  'scripts/__tests__/lint-components.spec.mjs',
  'scripts/__tests__/lint-elements.spec.mjs',
  'scripts/__tests__/lint-inline-code.spec.mjs',
  'scripts/__tests__/lint-media.spec.mjs',
  'scripts/__tests__/lint-modules.spec.mjs',
  'scripts/__tests__/lint-motion.spec.mjs',
  'scripts/__tests__/lint-page.spec.mjs',
  'scripts/__tests__/lint-prose-patterns.spec.mjs',
  'scripts/__tests__/lint-prose.spec.mjs',
  'scripts/__tests__/lint-reduced-motion.spec.mjs',
  'scripts/__tests__/lint-structure.spec.mjs',
  'scripts/__tests__/lint-tests.spec.mjs',
  'scripts/__tests__/lint-tokens.spec.mjs',
  'scripts/__tests__/lint-wrap.spec.mjs',
  'scripts/__tests__/page-files.spec.mjs',
  'scripts/__tests__/pages-summary.spec.mjs',
  'scripts/__tests__/pages-workflow.spec.mjs',
  'scripts/__tests__/phone-query.spec.mjs',
  'scripts/__tests__/playwright-summary.spec.mjs',
  'scripts/__tests__/recorded-address.spec.mjs',
  'scripts/__tests__/repository-links.spec.mjs',
  'scripts/__tests__/review-ask.spec.mjs',
  'scripts/lighthouse/page-files.mjs',
  'scripts/lighthouse/recorded-address.mjs',
  'scripts/lighthouse/stage-environment.mjs',
  'scripts/lint/element-attributes.mjs',
  'scripts/lint/inline-code.mjs',
  'scripts/lint/reduced-motion.mjs',
  'scripts/node/imports-like-vite.mjs',
  'scripts/page-loading.mjs',
  'scripts/pages-summary.mjs',
  'src/__test_support/reading-order.ts',
  'src/components/DragSortableTable/DragSortable.ts',
  'src/components/DragSortableTable/model/table-state.ts',
  'src/components/PillGlider/LegendDrawn.ts',
  'src/components/PropsWithClassName.ts',
  'src/navigation/Paths.ts',
  'src/navigation/arrival/ArrivalDrawn.ts',
  'src/navigation/search-params/__tests__/address-query.spec.ts',
  'src/navigation/search-params/__tests__/search-params.spec.tsx',
  'src/navigation/search-params/address-query.ts',
  'src/navigation/search-params/keeping-the-place.ts',
  'src/navigation/search-params/places-kept.ts',
  'src/navigation/search-params/renamed-names.ts',
  'src/page/PageFocus.ts',
  'src/page/PageMessages.ts',
  'src/page/PagePaints.ts',
  'src/page/PageUnknown.ts',
  'src/page/PushedLast.ts',
  'src/page/__test_support/shown-search.tsx',
  'src/page/closed-listings.ts',
  'src/pages/Demos/Accordions/OpenFolds.ts',
  'src/pages/Demos/Accordions/Plain/plain-fold-change.ts',
  'src/pages/Demos/Accordions/Plain/plain-fold.ts',
  'src/pages/Demos/Accordions/accordion-props.ts',
  'src/pages/Demos/Accordions/dealt-folds.ts',
  'src/pages/Demos/Accordions/fold-change.ts',
  'src/pages/Demos/Accordions/fold-input.ts',
  'src/pages/Demos/Accordions/listed/accordions-listed.ts',
  'src/pages/Demos/Accordions/open-folds.ts',
  'src/pages/Demos/Accordions/part-pages/accordion-part-listings.ts',
  'src/pages/Demos/Accordions/part-pages/part-pages.ts',
  'src/pages/Demos/Accordions/platform-builds.ts',
  'src/pages/Demos/Accordions/tab-headings.ts',
  'src/pages/Demos/Charts/Axes/ChartAxes.ts',
  'src/pages/Demos/Charts/Candles/ShapedCandles.ts',
  'src/pages/Demos/Charts/Candles/candle-shapes.ts',
  'src/pages/Demos/Charts/DrawTheChart/chart-drawings.ts',
  'src/pages/Demos/Charts/DrawTheChart/custom-properties-taught.ts',
  'src/pages/Demos/Charts/DrawTheChart/drawn-charts.ts',
  'src/pages/Demos/Charts/DrawTheChart/hand-drawn-candles.ts',
  'src/pages/Demos/Charts/DrawTheChart/hand-drawn-pie.ts',
  'src/pages/Demos/Charts/DrawTheChart/hand-drawn-pressure.ts',
  'src/pages/Demos/Charts/DrawTheChart/hand-drawn.ts',
  'src/pages/Demos/Charts/DrawTheChart/listing-lines.ts',
  'src/pages/Demos/Charts/DrawTheChart/listing-notes.ts',
  'src/pages/Demos/Charts/DrawTheChart/made-up-buckets.ts',
  'src/pages/Demos/Charts/DrawTheChart/script-in-tenths.ts',
  'src/pages/Demos/Charts/GroupTradesIntoBuckets/the-buckets.ts',
  'src/pages/Demos/Charts/JoinThePast/the-past.ts',
  'src/pages/Demos/Charts/OpenASocket/made-up-feed.ts',
  'src/pages/Demos/Charts/OpenASocket/messages-at-the-start.ts',
  'src/pages/Demos/Charts/Pie/ShapedPie.ts',
  'src/pages/Demos/Charts/Pie/pie-measures.ts',
  'src/pages/Demos/Charts/Pie/pie-shapes.ts',
  'src/pages/Demos/Charts/Pressure/ShapedPressure.ts',
  'src/pages/Demos/Charts/Pressure/pressure-shapes.ts',
  'src/pages/Demos/Charts/__test_support/connection-choice.ts',
  'src/pages/Demos/Charts/__test_support/draw-the-chart.ts',
  'src/pages/Demos/Charts/__test_support/group-trades-into-buckets.ts',
  'src/pages/Demos/Charts/__test_support/join-the-past.ts',
  'src/pages/Demos/Charts/__test_support/open-a-socket.ts',
  'src/pages/Demos/Charts/__test_support/the-workspace.ts',
  'src/pages/Demos/Charts/__tests__/chart-caption.spec.ts',
  'src/pages/Demos/Charts/__tests__/made-up-feed.spec.ts',
  'src/pages/Demos/Charts/__tests__/period-display.spec.ts',
  'src/pages/Demos/Charts/__tests__/the-past.spec.ts',
  'src/pages/Demos/Charts/bar-depth.ts',
  'src/pages/Demos/Charts/bucket-places.ts',
  'src/pages/Demos/Charts/candle-defined.ts',
  'src/pages/Demos/Charts/chart-caption.ts',
  'src/pages/Demos/Charts/chart-kinds.ts',
  'src/pages/Demos/Charts/chart-part-listings.ts',
  'src/pages/Demos/Charts/chart-travel-change.ts',
  'src/pages/Demos/Charts/chart-travel.ts',
  'src/pages/Demos/Charts/charts-book.ts',
  'src/pages/Demos/Charts/desk-exhibit.ts',
  'src/pages/Demos/Charts/feed-status.ts',
  'src/pages/Demos/Charts/listed/charts-listed.ts',
  'src/pages/Demos/Charts/maybe-taught.ts',
  'src/pages/Demos/Charts/period-display.ts',
  'src/pages/Demos/Charts/place-in-the-book.ts',
  'src/pages/Demos/DragAndDrop/HideAnimatedList.tsx',
  'src/pages/Demos/DragAndDrop/HideStaticList.tsx',
  'src/pages/Demos/DragAndDrop/KeepAnimatedList.tsx',
  'src/pages/Demos/DragAndDrop/KeepStaticList.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/aloft.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/arm.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/commit.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/direct.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/drop.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/end.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/guarantees.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/motion.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/order.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/shroud.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/sources.ts',
  'src/pages/Demos/DragAndDrop/Recipe/steps/stand.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/tells.tsx',
  'src/pages/Demos/DragAndDrop/Recipe/steps/zone.tsx',
  'src/pages/Demos/DragAndDrop/__test_support/drag-exhibit.ts',
  'src/pages/Demos/DragAndDrop/__test_support/list-item-that-drags.ts',
  'src/pages/Demos/DragAndDrop/__test_support/making-room.ts',
  'src/pages/Demos/DragAndDrop/__test_support/the-order-changes.ts',
  'src/pages/Demos/DragAndDrop/__test_support/where-it-may-land.ts',
  'src/pages/Demos/DragAndDrop/__tests__/drag-sort.spec.ts',
  'src/pages/Demos/DragAndDrop/drag-sort-book.ts',
  'src/pages/Demos/DragAndDrop/drag-sort-change.ts',
  'src/pages/Demos/DragAndDrop/drag-sort-part-listings.ts',
  'src/pages/Demos/DragAndDrop/drag-sort.ts',
  'src/pages/Demos/DragAndDrop/drag-sorting.ts',
  'src/pages/Demos/DragAndDrop/listed/drag-sort-listed.ts',
  'src/pages/Demos/DragAndDrop/parts/ThreeItemsBehavior/three-items-behavior.ts',
  'src/pages/Demos/DragAndDrop/parts/ThreeItemsBehavior/what-the-list-does.ts',
  'src/pages/Demos/DragAndDrop/parts/ThreeItemsContext/items-under.ts',
  'src/pages/Demos/DragAndDrop/parts/ThreeItemsContext/three-items-kept.ts',
  'src/pages/Demos/DragAndDrop/parts/__tests__/events-sent.spec.ts',
  'src/pages/Demos/DragAndDrop/parts/__tests__/three-items.spec.ts',
  'src/pages/Demos/DragAndDrop/parts/events-sent.ts',
  'src/pages/Demos/DragAndDrop/parts/making-room/__tests__/payload-during-the-drag.spec.ts',
  'src/pages/Demos/DragAndDrop/parts/making-room/payload-during-the-drag.ts',
  'src/pages/Demos/DragAndDrop/parts/three-items.ts',
  'src/pages/Demos/DragAndDrop/slide-starts.ts',
  'src/pages/Demos/Exhibit/ExhibitRank.ts',
  'src/pages/Demos/Market/Period.ts',
  'src/pages/Demos/Market/Trading/MarketContext.ts',
  'src/pages/Demos/Market/__tests__/trade-totals.spec.ts',
  'src/pages/Demos/Market/coinbase-history.ts',
  'src/pages/Demos/Market/held-trades.ts',
  'src/pages/Demos/Market/live-trades.ts',
  'src/pages/Demos/Market/period-history.ts',
  'src/pages/Demos/Market/recent-trades.ts',
  'src/pages/Demos/Market/trade-totals.ts',
  'src/pages/Demos/OffersAChart.ts',
  'src/pages/Demos/Recipe/StepHeadingId.ts',
  'src/pages/Demos/Recipe/StoryDepth.ts',
  'src/pages/Demos/Tables/Builds/LiveTable/LiveTable.tsx',
  'src/pages/Demos/Tables/Builds/LiveTable/Vanilla/live-table-assembly.ts',
  'src/pages/Demos/Tables/Builds/LiveTable/Vanilla/live-table-frame.ts',
  'src/pages/Demos/Tables/Builds/StillTable/StillTable.tsx',
  'src/pages/Demos/Tables/Builds/StillTable/Vanilla/still-frame.ts',
  'src/pages/Demos/Tables/Builds/StillTable/Vanilla/still-table-frame.ts',
  'src/pages/Demos/Tables/Builds/StillTable/table-snapshot.ts',
  'src/pages/Demos/Tables/Builds/__test_support/still-table.ts',
  'src/pages/Demos/Tables/Builds/__test_support/trade-path.ts',
  'src/pages/Demos/Tables/Builds/__tests__/live-table-frame.spec.ts',
  'src/pages/Demos/Tables/Builds/__tests__/live-table.spec.tsx',
  'src/pages/Demos/Tables/Builds/__tests__/still-frame.spec.ts',
  'src/pages/Demos/Tables/Builds/__tests__/still-table.spec.tsx',
  'src/pages/Demos/Tables/Builds/__tests__/trade-path-said.spec.ts',
  'src/pages/Demos/Tables/Builds/market-refusal.ts',
  'src/pages/Demos/Tables/Builds/market-trouble.ts',
  'src/pages/Demos/Tables/Builds/trade-path-said.ts',
  'src/pages/Demos/Tables/Frame/Vanilla/Eager.ts',
  'src/pages/Demos/Tables/Frame/Vanilla/table/number-cell.ts',
  'src/pages/Demos/Tables/Frame/Vanilla/table/table-state.ts',
  'src/pages/Demos/Tables/Frame/frame-heard-change.ts',
  'src/pages/Demos/Tables/Frame/frame-heard.ts',
  'src/pages/Demos/Tables/Frame/framed-table-told.ts',
  'src/pages/Demos/Tables/Frame/live-frame.ts',
  'src/pages/Demos/Tables/Frame/table-frame-change.ts',
  'src/pages/Demos/Tables/Frame/table-frame-source.ts',
  'src/pages/Demos/Tables/Frame/table-frame.ts',
  'src/pages/Demos/Tables/LiveTablePart.tsx',
  'src/pages/Demos/Tables/Recipe/build-region.ts',
  'src/pages/Demos/Tables/Recipe/sort-build.ts',
  'src/pages/Demos/Tables/Recipe/steps/vertical.tsx',
  'src/pages/Demos/Tables/Recipe/story-lines.ts',
  'src/pages/Demos/Tables/Recipe/table-stories.ts',
  'src/pages/Demos/Tables/StillTablePart.tsx',
  'src/pages/Demos/Tables/__test_support/story-built.ts',
  'src/pages/Demos/Tables/__tests__/table-told.spec.ts',
  'src/pages/Demos/Tables/features-place.ts',
  'src/pages/Demos/Tables/listed/tables-listed.ts',
  'src/pages/Demos/Tables/living-stories.ts',
  'src/pages/Demos/Tables/part-pages.ts',
  'src/pages/Demos/Tables/parts-beside.ts',
  'src/pages/Demos/Tables/retired-choices.ts',
  'src/pages/Demos/Tables/table-part-listings.ts',
  'src/pages/Demos/Tables/table-told.ts',
  'src/pages/Demos/Tables/table-tutorial-listings.ts',
  'src/pages/Demos/Tables/tables-book.ts',
  'src/pages/Demos/Tables/tutorial-pages.ts',
  'src/pages/Demos/ZIndexDemo/__test_support/exhibit-reads.ts',
  'src/pages/Demos/ZIndexDemo/__tests__/pile-lines.spec.ts',
  'src/pages/Demos/ZIndexDemo/listed/z-index-listed.ts',
  'src/pages/Demos/ZIndexDemo/part-pages/part-pages.ts',
  'src/pages/Demos/ZIndexDemo/part-pages/z-index-part-listings.ts',
  'src/pages/Demos/ZIndexDemo/pile-code.ts',
  'src/pages/Demos/ZIndexDemo/pile-lines.ts',
  'src/pages/Demos/ZIndexDemo/raised-card-choice.ts',
  'src/pages/Demos/ZIndexDemo/raised-card-param.ts',
  'src/pages/Demos/ZIndexDemo/second-position.ts',
  'src/pages/Demos/ZIndexDemo/the-browsers-own-rule.ts',
  'src/pages/Demos/ZIndexDemo/top-layer-story-title-id.ts',
  'src/pages/Demos/__test_support/demos-nav.ts',
  'src/pages/Demos/__test_support/exhibit-samples.ts',
  'src/pages/Demos/__test_support/parts-fold.ts',
  'src/pages/Demos/__test_support/parts-index.ts',
  'src/pages/Demos/__test_support/tab-pager.ts',
  'src/pages/Demos/__tests__/parts-listed.spec.ts',
  'src/pages/Demos/book-ends.ts',
  'src/pages/Demos/demo-pages.ts',
  'src/pages/Demos/demo-tab-listings.ts',
  'src/pages/Demos/demo-tab.ts',
  'src/pages/Demos/demo-topics.ts',
  'src/pages/Demos/parts-listed.ts',
  'src/pages/Demos/renamed-choices.ts',
  'src/pages/Demos/retired-choices.ts',
  'src/pages/Demos/shown-topic.ts',
  'src/pages/Demos/tab-parts.ts',
  'src/pages/Demos/the-part.ts',
  'src/pages/Gallery/GalleryPaths.ts',
  'src/pages/Gallery/Links.ts',
  'src/pages/Gallery/gallery-listing.ts',
  'src/pages/Gallery/renamed-choices.ts',
  'src/pages/Home/plates/Ellipse.ts',
  'src/transport/HTTPError.ts'
];
const owedHrefReads = ['e2e/carried-choices.e2e.ts'];
const owedReadsByScript = [
  'e2e/__test_support/accordions.ts',
  'e2e/__test_support/banner-edge.ts',
  'e2e/__test_support/banner-windows-edge.ts',
  'e2e/__test_support/charts.ts',
  'e2e/__test_support/dialog-exhibit.ts',
  'e2e/__test_support/drag-sort.ts',
  'e2e/__test_support/drawing-reads.ts',
  'e2e/__test_support/feedback.ts',
  'e2e/__test_support/finger.ts',
  'e2e/__test_support/gallery.ts',
  'e2e/__test_support/in-the-window.ts',
  'e2e/__test_support/keyboard.ts',
  'e2e/__test_support/menu-beside.ts',
  'e2e/__test_support/motion.ts',
  'e2e/__test_support/popover-exhibit.ts',
  'e2e/__test_support/position.ts',
  'e2e/__test_support/practice.ts',
  'e2e/__test_support/site.ts',
  'e2e/__test_support/stacking.ts',
  'e2e/__test_support/terms.ts',
  'e2e/__test_support/tutorial-tables.ts',
  'e2e/__test_support/z-index.ts',
  'e2e/arrival.e2e.ts',
  'e2e/feedback.e2e.ts',
  'e2e/gallery.e2e.ts',
  'e2e/users.e2e.ts',
  'e2e/z-index-dialog.e2e.ts',
  'e2e/z-index-popover.e2e.ts'
];

const shape = {
  '@stylistic/indent': ['error', 2, {SwitchCase: 1}],
  '@stylistic/quotes': ['error', 'single', {avoidEscape: true}],
  '@stylistic/jsx-quotes': ['error', 'prefer-double'],
  '@stylistic/semi': ['error', 'always'],
  '@stylistic/comma-dangle': ['error', {arrays: 'never', objects: 'never', imports: 'never', exports: 'never', functions: 'never', enums: 'never', tuples: 'never', generics: 'ignore'}],
  '@stylistic/object-curly-spacing': ['error', 'never'],
  '@stylistic/array-bracket-spacing': ['error', 'never'],
  '@stylistic/arrow-parens': ['error', 'as-needed'],
  '@stylistic/arrow-spacing': 'error',
  '@stylistic/brace-style': ['error', '1tbs', {allowSingleLine: true}],
  '@stylistic/comma-spacing': 'error',
  '@stylistic/key-spacing': 'error',
  '@stylistic/keyword-spacing': 'error',
  '@stylistic/space-infix-ops': 'error',
  '@stylistic/space-before-blocks': 'error',
  '@stylistic/space-before-function-paren': ['error', {anonymous: 'always', named: 'never', asyncArrow: 'always'}],
  '@stylistic/no-trailing-spaces': 'error',
  '@stylistic/no-multiple-empty-lines': ['error', {max: 1, maxEOF: 0}],
  '@stylistic/eol-last': 'error',
  '@stylistic/member-delimiter-style': 'error',
  '@stylistic/type-annotation-spacing': 'error',
  '@stylistic/jsx-curly-spacing': ['error', {when: 'never'}],
  '@stylistic/jsx-equals-spacing': ['error', 'never'],
  '@stylistic/jsx-tag-spacing': ['error', {beforeSelfClosing: 'never', beforeClosing: 'never'}],
  'wrap/needless-wrap': 'error',
  '@stylistic/max-len': ['error', {
    code: 120, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreRegExpLiterals: true
  }]
};

const comparedToUndefined = {
  selector: 'BinaryExpression:matches([left.type="Identifier"][left.name="undefined"], [right.type="Identifier"][right.name="undefined"], [left.raw="null"], [right.raw="null"])',
  message: 'Say presence with has, empty, is, not or maybe from sand, never a comparison to null or undefined.'
};

const inlineAction = {
  selector: 'CallExpression:matches([callee.name="dispatch"], [callee.property.name="dispatch"]) > ObjectExpression.arguments',
  message: 'Dispatch what an action creator returns, as Feedback and UserInformation do, never an object written here.'
};

const childrenInProps = {
  selector: 'TSPropertySignature[key.name="children"]',
  message: 'Take children through PropsWithChildren<Props>, never as a key of the props type.'
};

const presence = {'no-restricted-syntax': ['error', comparedToUndefined, inlineAction, childrenInProps]};
const aClass = {
  selector: ':matches(ClassDeclaration, ClassExpression)',
  message: 'Write a module, an object of behaviors, never a class.'
};
const typeTests = {'no-restricted-imports': ['error', {paths: [{
  name: 'vitest',
  importNames: ['expectTypeOf', 'assertType'],
  message: 'A spec pins what a reader does or meets; the types are tsc\'s to hold.'
}]}]};

const markup = {'no-restricted-syntax': ['error', comparedToUndefined, bareInlineCode, inlineAction, childrenInProps]};
const modulesOnly = {
  presence: {'no-restricted-syntax': [...presence['no-restricted-syntax'], aClass]},
  markup: {'no-restricted-syntax': [...markup['no-restricted-syntax'], aClass]}
};
const aBarePromise = {
  selector: ':matches(AwaitExpression, NewExpression[callee.name="Promise"], CallExpression[callee.property.name="then"], ' +
    ':function[async=true])',
  message: 'No bare promise in src: wrap what the platform hands over in asyncResult, or drop it with void.'
};
const promiseFree = {
  presence: {'no-restricted-syntax': [...modulesOnly.presence['no-restricted-syntax'], aBarePromise]},
  markup: {'no-restricted-syntax': [...modulesOnly.markup['no-restricted-syntax'], aBarePromise]}
};
const shapedByTheFramework = ['src/routes.ts', 'src/entry.server.tsx'];
const noMutation = 'No mutation in src (AGENTS.md): build a new value, or keep state between events in a store from ' +
  '@components/store';
const platformFields = 'textContent|value|defaultValue|checked|open|hidden|tabIndex|className|current|' +
  'effectAllowed|dropEffect';
const dateSetters = ['FullYear', 'Month', 'Date', 'Hours', 'Minutes', 'Seconds', 'Milliseconds']
  .flatMap(part => [`set${part}`, `setUTC${part}`]).concat('setTime').join('|');
const mutators = `push|pop|shift|unshift|splice|sort|reverse|fill|copyWithin|set|delete|add|clear|append|${dateSetters}`;
const freshArray = 'map|filter|flatMap|flat|slice|concat|split|keys|values|entries|from';
const orderedCopy = ':not([callee.property.name=/^(sort|reverse)$/]:matches([callee.object.type="ArrayExpression"], ' +
  `[callee.object.type="CallExpression"][callee.object.callee.property.name=/^(${freshArray})$/]))`;
// http's delete is HTTP's DELETE.
const returnsANewValue = ':not([callee.object.name="http"][callee.property.name="delete"])' +
  ':not([callee.object.name="usersApi"][callee.property.name=/^(add|delete)$/])' +
  ':not([callee.object.name="tally"][callee.property.name="add"])';
const mutation = [
  {selector: 'VariableDeclaration[kind!="const"]', message: `${noMutation}; name each value with const.`},
  {selector: 'AssignmentExpression:not([left.type="MemberExpression"]), UpdateExpression', message: `${noMutation}.`},
  {
    selector: ':matches(ForOfStatement, ForInStatement)[left.type!="VariableDeclaration"]',
    message: `${noMutation}; declare the loop's value with const.`
  },
  {
    selector: 'CallExpression[callee.property.name=/^(call|apply)$/][callee.object.object.property.name="prototype"]' +
      `[callee.object.property.name=/^(${mutators})$/]`,
    message: `${noMutation}.`
  },
  {selector: 'UnaryExpression[operator="delete"]', message: `${noMutation}; leave the name out of a new object.`},
  {
    selector: 'AssignmentExpression[left.type="MemberExpression"]' +
      `:not([left.computed=false][left.property.name=/^(${platformFields})$/])` +
      ':not([left.computed=false][left.object.property.name="dataset"])',
    message: `${noMutation}. Only a field named in platformFields, or a dataset entry written by name, passes.`
  },
  {
    selector: 'CallExpression' +
      `:matches([callee.property.name=/^(${mutators})$/], [callee.property.value=/^(${mutators})$/])` +
      ':not([callee.object.property.name="classList"])' + orderedCopy + returnsANewValue,
    message: `${noMutation}: map, filter, concat, [...list].sort() for a sorted copy, or a Map or URLSearchParams ` +
      'built from entries.'
  },
  {
    selector: 'CallExpression[callee.object.name="Object"][callee.property.name="assign"]' +
      ':not([arguments.0.type="ObjectExpression"])',
    message: `${noMutation}; spread into a new object.`
  },
  {
    selector: 'CallExpression[callee.object.name="Object"]' +
      '[callee.property.name=/^(defineProperty|defineProperties|setPrototypeOf)$/], ' +
      'CallExpression[callee.object.name="Reflect"]' +
      '[callee.property.name=/^(set|deleteProperty|defineProperty|setPrototypeOf)$/]',
    message: `${noMutation}; spread into a new object.`
  }
];
const mutationFree = {
  presence: {'no-restricted-syntax': [...promiseFree.presence['no-restricted-syntax'], ...mutation]},
  markup: {'no-restricted-syntax': [...promiseFree.markup['no-restricted-syntax'], ...mutation]},
  framework: {
    presence: {'no-restricted-syntax': [...modulesOnly.presence['no-restricted-syntax'], ...mutation]},
    markup: {'no-restricted-syntax': [...modulesOnly.markup['no-restricted-syntax'], ...mutation]}
  }
};
const specs = Object.fromEntries([
  'await-async-events', 'await-async-queries', 'await-async-utils', 'no-await-sync-events', 'no-await-sync-queries',
  'no-container', 'no-debugging-utils', 'no-dom-import', 'no-global-regexp-flag-in-query', 'no-manual-cleanup',
  'no-promise-in-fire-event', 'no-test-id-queries', 'no-unnecessary-act', 'no-wait-for-multiple-assertions',
  'no-wait-for-side-effects', 'no-wait-for-snapshot', 'prefer-find-by', 'prefer-presence-queries',
  'prefer-query-by-disappearance', 'render-result-naming-convention'
].map(rule => [`testing-library/${rule}`, 'error']));

const journeys = Object.fromEntries([
  'missing-playwright-await', 'no-commented-out-tests', 'no-duplicate-hooks', 'no-element-handle', 'no-eval',
  'no-focused-test', 'no-networkidle', 'no-page-pause', 'no-raw-locators', 'no-standalone-expect', 'no-unsafe-references',
  'no-unused-locators', 'no-useless-await', 'no-useless-not', 'no-wait-for-navigation', 'no-wait-for-selector',
  'no-wait-for-timeout', 'prefer-native-locators', 'prefer-web-first-assertions', 'require-annotation-reason',
  'valid-describe-callback', 'valid-expect', 'valid-expect-in-promise'
].map(rule => [`playwright/${rule}`, 'error']));

const vanilla = ['src/pages/Demos/Tables/Frame/Vanilla/**', 'src/pages/Demos/Accordions/Plain/**',
  'src/pages/Demos/Tables/Builds/StillTable/Vanilla/**', 'src/pages/Demos/Tables/Builds/LiveTable/Vanilla/**'];

const refsWithAReason = [
  'src/banners/Banners.tsx', 'src/components/Modal/Modal.tsx', 'src/pages/Demos/Accordions/MeasuredPanel.tsx',
  'src/pages/Demos/Controls/DialGroup.tsx', 'src/pages/Demos/ZIndexDemo/TheQuestionThatHoldsThePage.tsx'
];

const specsAndTheirSupport = ['**/__tests__/**', '**/__test_support/**'];

const refsRestricted = {
  name: 'react',
  importNames: ['useRef', 'createRef', 'forwardRef'],
  message: 'a ref holds a dialog shown as a modal, reads an element\'s details nothing else gives, shows a popover the site raises with no invoker, or shows a dialog that is not modal by show() where a tutorial\'s sample calls it; list the file in refsWithAReason. An element an event hands over, and what a walk from it reaches among the component\'s own parts, need no ref'
};

const carriedLinks = ['src/navigation/carried-link/CarriedLink.tsx', 'src/navigation/carried-link/CarriedNavLink.tsx'];

const linksRestricted = {
  name: 'react-router',
  importNames: ['Link', 'NavLink'],
  message: 'a link keeps the reader\'s address: use CarriedLink or CarriedNavLink from @navigation/carried-link'
};

const oldWayExhibits = [
  'src/pages/Demos/Accordions/ExclusiveAccordion.tsx', 'src/pages/Demos/Accordions/InclusiveAccordion.tsx'
];

module.exports = [
  {
    ignores: ['dist/**', 'build/**', 'build-ssr/**', 'node_modules/**', 'coverage/**', 'playwright-report/**',
      'test-results/**', '.lighthouseci/**']
  },
  {
    files: ['**/*.{js,mjs,cjs,ts}'],
    languageOptions: {
      parser,
      parserOptions: {requireConfigFile: false, babelOptions: {presets: ['@babel/preset-typescript']}},
      ecmaVersion: 'latest',
      sourceType: 'module'
    },
    plugins: {'@stylistic': stylistic, wrap},
    rules: {...shape, ...presence}
  },
  {
    files: ['**/*.tsx'],
    languageOptions: {
      parser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {presets: ['@babel/preset-typescript'], plugins: ['@babel/plugin-syntax-jsx']}
      },
      ecmaVersion: 'latest',
      sourceType: 'module'
    },
    plugins: {'@stylistic': stylistic, wrap, prose},
    rules: {...shape, ...markup, 'prose/breaks-between-words': 'error'}
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    ignores: ['**/*.d.ts', 'scripts/lint/prose.mjs'],
    plugins: {prose},
    rules: {'prose/american-spelling': 'error'}
  },
  {
    files: ['src/**/*.ts', 'scripts/**/*.{js,mjs,cjs}', 'e2e/**/*.ts'],
    rules: modulesOnly.presence
  },
  {
    files: ['src/**/*.tsx'],
    rules: modulesOnly.markup
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['**/__tests__/**', '**/__test_support/**', '**/*.d.ts', ...shapedByTheFramework],
    rules: promiseFree.presence
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/__tests__/**', '**/__test_support/**', ...shapedByTheFramework],
    rules: promiseFree.markup
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['**/__tests__/**', '**/__test_support/**', '**/*.d.ts', ...shapedByTheFramework],
    rules: mutationFree.presence
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/__tests__/**', '**/__test_support/**', ...shapedByTheFramework],
    rules: mutationFree.markup
  },
  {
    files: shapedByTheFramework.filter(file => file.endsWith('.ts')),
    rules: mutationFree.framework.presence
  },
  {
    files: shapedByTheFramework.filter(file => file.endsWith('.tsx')),
    rules: mutationFree.framework.markup
  },
  {
    files: ['src/**/*.tsx'],
    plugins: {components},
    rules: {'components/rendered-as-jsx': 'error'}
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/__tests__/**', '**/__test_support/**'],
    rules: {'components/no-forwarded-props': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}', 'src/**/*.html/*.htmlclasses'],
    plugins: {classes},
    rules: {'classes/class-defined': 'error', 'classes/own-class-first': 'error'}
  },
  {
    files: ['src/**/*.html'],
    plugins: {classes},
    processor: 'classes/html'
  },
  {
    files: ['src/**/__tests__/**/*.{ts,tsx}', 'src/**/__test_support/**/*.{ts,tsx}'],
    plugins: {'testing-library': testingLibrary},
    rules: {...specs, ...typeTests}
  },
  {
    files: ['src/**/__test_support/**/*.{ts,tsx}'],
    plugins: {'testing-library': testingLibrary},
    rules: {'testing-library/prefer-screen-queries': 'error'}
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**'],
    plugins: {playwright},
    rules: {
      ...journeys,
      'playwright/no-skipped-test': ['error', {allowConditional: true}],
      'no-restricted-globals': ['error', {name: 'getComputedStyle', message: lookInAJourney}],
      'no-restricted-properties': ['error', ...looksRefused]
    }
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**', ...readsWithAReason, ...owedReadsByScript],
    rules: {
      'no-restricted-properties': ['error', ...looksRefused,
        ...['evaluate', 'evaluateAll', 'evaluateHandle', 'waitForFunction', '$eval', '$$eval']
          .map(property => ({property, message: readByLocators}))]
    }
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**', ...owedHrefReads],
    rules: {'no-restricted-syntax': [...modulesOnly.presence['no-restricted-syntax'], {
      selector: "CallExpression[callee.property.name='toHaveAttribute'][arguments.0.value='href']"
        + ':not([arguments.1.value=/^https:\\/\\/(?!ryandur\\.github\\.io\\/chosenpicachu(\\/|$))/i])',
      message: 'a link within the site is followed and checked by where the reader lands; only a link off the site is checked by its address'
    }]}
  },
  {
    files: ['e2e/**/*.ts'],
    ignores: ['e2e/looks/**', 'e2e/media/**', 'e2e/__test_support/journey.ts'],
    rules: {'no-restricted-imports': ['error', {paths: [{
      name: '@playwright/test',
      importNames: ['test'],
      message: 'a journey takes test from e2e/__test_support/journey.ts, which fails it on any page error'
    }]}]}
  },
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    ignores: ['**/*.d.ts'],
    rules: {'no-restricted-exports': ['error', {
      restrictDefaultExports: {direct: true, named: true, defaultFrom: true, namedFrom: true, namespaceFrom: true}
    }]}
  },
  {
    files: ['src/**/*.{ts,tsx}', 'e2e/**/*.ts'],
    ignores: ['e2e/__test_support/devices.ts', 'e2e/__test_support/patience.ts'],
    plugins: {modules},
    rules: {'modules/no-json-import': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__test_support/**', 'src/entry.client.tsx', 'src/hydrateTheSite.tsx',
      'src/transport/environment.ts', ...vanilla],
    plugins: {page},
    rules: {'page/no-page-globals': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__test_support/**'],
    rules: {'no-restricted-properties': ['error',
      {property: 'startViewTransition', message: 'motion is the style sheet\'s alone'},
      {property: 'animate', message: 'motion is the style sheet\'s alone'}
    ]}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...specsAndTheirSupport, ...refsWithAReason, ...carriedLinks],
    rules: {'no-restricted-imports': ['error', {paths: [refsRestricted, linksRestricted]}]}
  },
  {
    files: refsWithAReason,
    rules: {'no-restricted-imports': ['error', {paths: [linksRestricted]}]}
  },
  {
    files: carriedLinks,
    rules: {'no-restricted-imports': ['error', {paths: [refsRestricted]}]}
  },
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    plugins: {tests},
    rules: {'tests/no-double-of-ours': 'error', 'tests/parameterized-for-drift': 'error'}
  },
  {
    files: ['e2e/**/*.e2e.ts'],
    plugins: {tests},
    rules: {'tests/devices-are-projects': 'error', 'tests/tags-are-devices': 'error'}
  },
  {
    files: ['src/**/*.tsx'],
    plugins: {elements},
    rules: {'elements/fieldset-opens-with-its-legend': 'error', 'elements/no-footer-in-a-dialog': 'error'}
  },
  {
    files: ['src/**/*.tsx'],
    ignores: oldWayExhibits,
    plugins: {elements},
    rules: {'elements/no-div': 'error', 'elements/step-opens-with-its-heading': 'error'}
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__test_support/**', '**/*.d.ts'],
    plugins: {structure},
    rules: {
      'structure/one-export': 'error',
      'structure/has-index': 'error',
      'structure/through-index': 'error',
      'structure/index-top-level': 'error',
      'structure/by-feature': 'error'
    }
  },
  {
    files: ['src/**/*.{ts,tsx}', 'e2e/**/*.ts', 'scripts/**/*.mjs'],
    ignores: ['**/*.d.ts', ...owedFileNames],
    plugins: {structure},
    rules: {'structure/file-name-case': 'error'}
  }
];
