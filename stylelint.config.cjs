const {join} = require('node:path');
const {namedBreakpointsPlugin} = require('./scripts/lint/media/index.mjs');
const {motion} = require('./scripts/lint/motion.mjs');
const {reducedMotionOnce} = require('./scripts/lint/reducedMotionOnce.mjs');
const {sheetImported, sheetName} = require('./scripts/lint/sheets.mjs');
const {durationToken, tokenRead} = require('./scripts/lint/tokens.mjs');

const swipeKept = '/^overscroll-behavior/';
const type = ['/^font/', 'line-height', 'letter-spacing', 'word-spacing', 'text-transform'];

/** @param {string} property */
const typeOrSwipe = property => property.startsWith('overscroll')
  ? 'a scroller that keeps the swipe wears contained; the declaration lives in the vocabulary'
  : `"${property}" is type, which only src/styles/typography.css sets; add the class to the list there that sets it`;

const surface = ['/^background/', '/^border/', '/^outline/', 'box-shadow', '--ring'];

/** @param {string} property */
const surfaceOrSwipe = property => property.startsWith('overscroll')
  ? typeOrSwipe(property)
  : `"${property}" is a surface; set it in src/styles/surface.css, where the others are`;

const structure = [
  'display', '/^grid/', '/^flex/', 'gap', 'row-gap', 'column-gap', 'order',
  'position', 'float', 'clear', '/^inset/', 'top', 'right', 'bottom', 'left', 'z-index', '/^position-/', 'anchor-name',
  'anchor-scope',
  '/^padding/', '/^margin/', 'box-sizing',
  'width', 'height', '/^min-/', '/^max-/', 'inline-size', 'block-size', 'aspect-ratio',
  '/^align-/', '/^justify-/', '/^place-/',
  '/^overflow/', 'white-space', 'writing-mode', 'contain', '/^container/', 'isolation', 'resize',
  '/^transform/', 'translate', 'rotate', 'scale', '/^transition/', '/^animation/', '/^interpolate/',
  '/^--/', 'syntax', 'inherits', 'initial-value',
  'content', 'visibility', 'opacity', 'pointer-events', 'cursor', 'touch-action', 'user-select', '/^scroll-/',
  'vertical-align', 'text-align', 'text-indent', 'text-wrap', 'text-overflow',
  'table-layout', 'border-collapse', 'border-spacing', '/^border(-(block|inline|top|right|bottom|left)(-(start|end))?)?-width$/',
  'counter-reset', 'counter-increment', 'list-style-type',
  'stroke-width', 'vector-effect', 'stroke-dasharray', 'stroke-linejoin', 'stroke-linecap'
];

const ownBreakpoints = {
  'src/components/samples/InkedLines/InkedLines.css': ['200px'],
  'src/pages/Demos/Charts/Axes/Axes.css': ['40px', '80px', '110px', '160px', '180px', '260px'],
  'src/pages/Demos/Charts/ChartPartSection/ChartPartSection.css': ['12em', '44em'],
  'src/pages/Demos/Charts/ChartDesk/ChartDesk.css': ['180px', '870px'],
  'src/pages/Demos/Charts/WaysTable/WaysTable.css': ['17.9em'],
  'src/pages/Demos/Charts/workspacePart/WorkspacePart.css': ['180px'],
  'src/pages/Demos/DemoTabs/DemoTabs.css': ['47.5em'],
  'src/pages/Demos/PartsLayout.css': ['12em', '44em', '22em'],
  'src/pages/Demos/PartsLayout/PartsHead/PartsHead.css': ['44em', '22em'],
  'src/pages/Demos/Accordions/AccordionsTab/NumberedListing/NumberedListing.css': ['760px'],
  'src/pages/Demos/Tables/builds/TableBuild.css': ['700px'],
  'src/pages/Demos/Passages.css': ['92ch'],
  'src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradePath/TradePath.css': ['620px'],
  'src/pages/Demos/ZIndex/PileExhibit/PileLines/PileLines.css': ['270px'],
  'src/pages/Games/Chess/BoardCards.css': ['772px', '836px'],
  'src/pages/Games/Chess/boards/KeptBoards/KeptBoards.css': ['358px', '380px', '412px', '552px', '612px', '728px', '772px', '836px', '924px', '1098px', '1164px', '1236px', '1468px', '1556px', '1684px', '2244px'],
  'src/pages/Games/Chess/waitingChallenges/WaitingChallengeList/WaitingChallengeList.css': ['358px', '380px', '412px', '552px', '728px', '772px', '836px', '1116px', '1468px', '1680px'],
  'src/pages/Games/Chess/newGame/NewGame/ClockChoice/ClockChoice.css': ['220px'],
  'src/pages/Games/Chess/newGame/NewGame/NewGame.css': ['150px', '176px', '200px', '290px', '352px', '706px', '812px', '872px', '1159px', '1201px'],
  'src/pages/Games/Chess/friends/Friends/Friends.css': ['480px'],
  'src/pages/Home/Home.css': ['688px'],
  'src/pages/Practice/PracticeDrawing.css': ['496px + 26em', '496px + 45.625em'],
  'src/pages/Practice/presentation/ClassListDrawing/ClassListDrawing.css': ['53.75em'],
  'src/pages/Users/UserInformation/AddressFields/AddressFields.css': ['500px'],
  'src/styles/placement.css': ['440px']
};

const motionWithReason = ['src/pages/Demos/Accordions/HandBuiltFoldMotion.css'];

const sharedTokens = ['colors', 'spacing', 'timing', 'typography', 'chess']
  .map(sheet => join(__dirname, 'src', 'styles', `${sheet}.css`));
const measureReaders = {
  'src/BasePage.css': [
    'src/page/Header/Header.css',
    'src/pages/Demos/DemosPage.css',
    'src/pages/Gallery/GalleryBars.css',
    'src/pages/Gallery/settings/GallerySettings/GallerySettings.css',
    'src/pages/Games/Chess/seat/PlayerSeat/PlayerSeat.css',
    'src/pages/Home/Home.css',
    'src/pages/Practice/Practice.css',
    'src/pages/Record/Record.css'
  ],
  'src/pages/Demos/PartsLayout.css': [
    'src/pages/Demos/PartsLayout/PartsHead/PartsHead.css',
    'src/pages/Demos/PartsLayout/PartsPanel/PartsPanel.css'
  ],
  'src/pages/Games/Chess/BoardCards.css': [
    'src/pages/Games/Chess/boards/KeptBoards/KeptBoards.css',
    'src/pages/Games/Chess/waitingChallenges/WaitingChallengeList/WaitingChallengeList.css'
  ]
};

const supportedBrowsers = ['last 2 Chrome versions', 'last 2 Edge versions', 'last 2 Firefox versions',
  'last 2 Safari versions', 'last 2 iOS versions', 'last 2 Samsung versions',
  // caniuse tracks only the latest Chrome and Firefox on Android, so each of these reads one version
  'last 2 ChromeAndroid versions', 'last 2 FirefoxAndroid versions'];
const unneededWhereUnsupported = [
  'css3-cursors', 'css3-cursors-grab', // a phone has no pointer to draw a cursor for
  'css-resize', // iOS gives no resize handle; the field still scrolls
  'css-touch-action' // desktop Safari has no touch screen
];
const missingOnlyInPartsUnused = [
  'multicolumn', // column breaks; the site uses only column-gap, in grids and flex rows
  'css-relative-colors', // Samsung Internet lacks currentcolor as the origin; every origin here is a token
  'intrinsic-width', // Firefox lacks stretch; the site uses fit-content and max-content
  'css-text-indent', // Samsung Internet lacks each-line and hanging; the site indents by length
  'css-display-contents', // buttons lose their role; the site sets it on a section and a form
  // caniuse's partial is url() references and shapes; the site uses only inset() on an element, which Chromium,
  // Firefox and WebKit all clip alike (probed 2026-12-03)
  'css-clip-path',
  // caniuse's note says Safari lacks text-decoration-style, but WebKit 27.2 draws `underline dotted` unprefixed
  // (checked 2026-11-27); where a style is missing, the underline is solid
  'text-decoration'
];

module.exports = {
  overrides: [
    {
      files: ['src/**/*.css'],
      rules: {
        'property-allowed-list': [structure, {
          message: property => `"${property}" is a look; a component sheet holds structure, and a look is a word in src/styles that the element wears as a class`
        }]
      }
    },
    {
      files: ['src/styles/**/*.css', 'src/index.css'],
      rules: {'property-allowed-list': null, 'chosen/sheet-name': null}
    },
    {files: ['src/styles/**/*.css'], rules: {'property-disallowed-list': [[...type, swipeKept], {message: typeOrSwipe}]}},
    {files: ['src/styles/surface.css'], rules: {'property-disallowed-list': [type, {message: typeOrSwipe}]}},
    {files: ['src/styles/typography.css'], rules: {'property-disallowed-list': [[...surface, swipeKept], {message: surfaceOrSwipe}]}},
    {files: ['src/styles/reset.css'], rules: {'property-disallowed-list': [[swipeKept], {message: typeOrSwipe}]}},
    {files: ['src/styles/reset.css'], rules: {'selector-max-type': null}},
    ...Object.entries(measureReaders).map(([sheet, files]) => ({
      files,
      rules: {'csstools/value-no-unknown-custom-properties': [true, {importFrom: [...sharedTokens, join(__dirname, sheet)]}]}
    })),
    {files: motionWithReason, rules: {'chosen/compositor-motion': null, 'chosen/duration-token': null}}
  ],
  extends: ['stylelint-config-recommended'],
  plugins: [
    motion,
    namedBreakpointsPlugin,
    reducedMotionOnce,
    tokenRead,
    sheetImported,
    sheetName,
    durationToken,
    'stylelint-declaration-strict-value',
    'stylelint-value-no-unknown-custom-properties',
    'stylelint-no-unsupported-browser-features'
  ],
  rules: {
    'chosen/compositor-motion': true,
    'chosen/named-breakpoints': [true, {own: ownBreakpoints}],
    'plugin/no-unsupported-browser-features': [true, {
      browsers: supportedBrowsers,
      ignore: [...unneededWhereUnsupported, ...missingOnlyInPartsUnused]
    }],
    'chosen/reduced-motion-once': true,
    'chosen/token-read': true,
    'chosen/sheet-imported': true,
    'chosen/sheet-name': true,
    'chosen/duration-token': true,
    'selector-disallowed-list': [
      ['/(^|[\\s>+~,])(applet|acronym|big|blink|center|font|marquee|strike|tt)(?![\\w-])/'],
      {message: 'obsolete element — this is a strict html5 site'}
    ],
    'selector-max-type': [0, {
      // the argument of ::view-transition-old(root) is a transition's name, which the parser reads as a tag
      ignoreTypes: ['root'],
      message: 'a tag is styled only in src/styles/reset.css; give the element a class'
    }],
    'media-feature-range-notation': 'context',
    'property-disallowed-list': [
      [swipeKept],
      {message: typeOrSwipe}
    ],
    'property-no-vendor-prefix': true,
    'value-no-vendor-prefix': true,
    'csstools/value-no-unknown-custom-properties': [true, {importFrom: sharedTokens}],
    'scale-unlimited/declaration-strict-value': [
      [
        'font-size', '/^padding/', '/^margin/', '/gap$/',
        'color', '/-color$/', 'fill', 'stroke', 'background', 'background-image', '/^border/'
      ],
      {
        ignoreFunctions: false,
        ignoreValues: [
          '0', 'auto', 'inherit', 'initial', 'normal', 'unset', 'none',
          '62.5%', '100%', 'transparent', 'currentcolor', 'no-repeat', 'center', 'cover',
          'solid', 'dashed', 'dotted', 'collapse', 'separate', '50%',
          '/^calc\\(/', '/^url\\(/', '/^linear-gradient/', '/^radial-gradient/'
        ]
      }
    ]
  }
};
