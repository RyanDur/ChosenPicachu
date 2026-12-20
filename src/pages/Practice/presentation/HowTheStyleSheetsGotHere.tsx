import {FC} from 'react';
import {repository} from '@navigation';

const commits = {
  firstColors: repository.commit('adcea5c46c146648114a657255869dae7d8629fc'),
  gridsMoved: repository.commit('82e8a8fce0211138ff50eadd6d66541ac634a26b'),
  sassArrived: repository.commit('46fdc973513b834ad8152c8615ac404e4f63be2c'),
  breakpointsNamed: repository.commit('05ed42dceef29f0970a176029dd53099faaab1bb'),
  movedToVite: repository.commit('f5a97db30cc98a941fae5aeb50129519afcb8b13'),
  plainCss: repository.commit('8211165b61ca2ba8faa9e3acb2ca702d2871ff4f'),
  stylelintAdded: repository.commit('ad1b12ca185de763e2e2ee978e100fb26b40c5a2'),
  stylelintSetUpAgain: repository.commit('b0760bd37e62421c7734dd727757278323e9576e'),
  sizeRefused: repository.commit('ef71bba8f8304a9c6144268f043039d48846100e'),
  colorRefused: repository.commit('17cc06381e6582d87b6e1cacffe6b979a3496a97'),
  resetReplaced: repository.commit('8167414106846aa8d764c9abc525f5f9e0ddcbbb'),
  tablesSplit: repository.commit('997a8716a92a438f09f4806457c98754ee55397d'),
  tableFolders: repository.commit('fc70d440af95152bf5ca72ed12f4f099959d0eb2'),
  wordsGivenSheets: repository.commit('33fa6d4f292ebe83e452c698753e51a2ecaaf2f8'),
  sharedGone: repository.commit('dd563d82c1fc0b0fd2dfdd6c3e44ede5d971a525'),
  tagRefused: repository.commit('ee61fe5b2d1d30ba0419fe3894272d4b7b4d6429'),
  lookRefused: repository.commit('35049bb3f1cda2921b74b8586dc0084e5a7eccda'),
  strayClassRefused: repository.commit('3aa1ca7e54e8530335b307a82dbf9e9cd4f58dd3'),
  phoneNamed: repository.commit('9172ddb472d27453d36a5e531df6a1c9f55aa4fa')
};

export const HowTheStyleSheetsGotHere: FC = () =>
  <>
    <h3 className="paragraph bold">How the style sheets got here</h3>
    <p className="paragraph">The split between structure and looks is from the site’s first two weeks. The lints that
      hold it came five years later.</p>
    <p className="paragraph">The first commit, on June 13, 2021, had three style sheets. Within a week the
      site’s <a className="signpost" href={commits.firstColors}>first colors had names</a>, as custom properties. A week
      after that I <a className="signpost" href={commits.gridsMoved}>moved the grids into style sheets of their
        own</a>: <code className="monospaced">App.layout.css</code> said where the parts of the page went,
      and <code className="monospaced">App.css</code> said how they looked.</p>
    <p className="paragraph">In July 2021 I <a className="signpost" href={commits.sassArrived}>brought in Sass</a>. The
      colors and the spacing stayed custom properties. Sass let me write one rule inside another and, from
      September, <a className="signpost" href={commits.breakpointsNamed}>give a breakpoint a name</a>. Until then the
      style sheets changed layout at four different widths. After it they changed at
      two, <code className="monospaced">$tablet</code> and <code className="monospaced">$mobile</code>. A custom
      property can’t do that job, because a media query can’t read one.</p>
    <p className="paragraph">Sass left on July 29, 2024, in <a className="signpost" href={commits.movedToVite}>the
      commit that moved the build to Vite</a>. Browsers could nest rules themselves by then, so the
      rules <a className="signpost" href={commits.plainCss}>came back as plain CSS</a> with their nesting kept. The
      breakpoints lost their names, and I
      wrote <code className="monospaced">1547px</code> and <code className="monospaced">1000px</code> out in every media
      query that used them.</p>
    <p className="paragraph">In 2026 I went back to linting the style sheets. I
      had <a className="signpost" href={commits.stylelintAdded}>added Stylelint</a> in August 2021, and the move to Vite
      took it out. I <a className="signpost" href={commits.stylelintSetUpAgain}>set it up again</a> on July 21. On
      August 2 it began to refuse <a className="signpost" href={commits.sizeRefused}>a size</a> and
      then <a className="signpost" href={commits.colorRefused}>a color</a> written as a number where a token belongs.
      The same day <a className="signpost" href={commits.resetReplaced}>Eric Meyer’s reset</a> took the place of
      normalize.css.</p>
    <p className="paragraph">On August 5 I <a className="signpost" href={commits.tablesSplit}>split the tables’ one
      style sheet</a> among the parts that wear it, so the rules for a header sat beside the header. The next
      day <a className="signpost" href={commits.tableFolders}>each table got a folder of its own</a>. On August 13 the
      words for placement and surfaces <a className="signpost" href={commits.wordsGivenSheets}>got style sheets of their
        own</a>, <code className="monospaced">center</code> and <code className="monospaced">rounded-corners</code> among
      them,
      and <a className="signpost" href={commits.sharedGone}><code className="monospaced">shared.css</code> went</a>. It
      had held a link’s look, a way to put something off screen and a rule for view transitions. Each moved to a style
      sheet named for what it holds.</p>
    <p className="paragraph">In October the lints took up the split itself. Since October
      7, <a className="signpost" href={commits.tagRefused}>only the reset may style a tag</a>. Since October
      8, <a className="signpost" href={commits.lookRefused}>a component’s style sheet may hold only structure</a>,
      and <a className="signpost" href={commits.strayClassRefused}>a class has to come from</a> a style sheet beside the
      element, above it, or shared. I had cleared every look out of the component style sheets first, so the structure
      rule started with no exceptions.</p>
    <p className="paragraph">In December a media query could read a breakpoint’s name
      again: <code className="monospaced">spacing.css</code> <a className="signpost" href={commits.phoneNamed}>names the
        phone’s media query</a> with <code className="monospaced">@custom-media</code>, which the build turns into plain
      media queries.</p>
  </>;
