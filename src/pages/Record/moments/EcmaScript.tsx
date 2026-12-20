import {FC} from 'react';
import {YearMoment} from './YearMoment';
import {momentInBriefLook} from './momentInBriefLook';
import {FullerStory} from './FullerStory';
import {moments} from '../calendar';

const jScriptDialect = 'https://en.wikipedia.org/wiki/JScript';
const javaScriptLanguage = 'https://en.wikipedia.org/wiki/JavaScript';
const fifthEdition = 'https://262.ecma-international.org/5.1/';
const ecma262Editions = 'https://ecma-international.org/publications-and-standards/standards/ecma-262/';
const infoworldInterview = 'https://www.infoworld.com/article/2653798/javascript-creator-ponders-past--future.html';
const computerworldInterview = 'https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html';

export const EcmaScript: FC = () =>
  <YearMoment heading={moments.headings.ecmaScript}>
    <p className={momentInBriefLook}>Microsoft shipped its own JavaScript, JScript, in Internet Explorer 3 in August
      1996, and the two dialects differed enough that pages worked in one browser and not the other. Netscape took the
      language to Ecma, the European standards body, that November. The first edition of the standard, named ECMAScript,
      was adopted in June 1997.</p>
    <FullerStory>
      <p className="paragraph muted-ink hyphenated">JavaScript had shipped in Navigator 2.0, and Microsoft answered in
        kind: <a className="signpost" href={jScriptDialect}>“JScript was first supported in the Internet Explorer 3.0
          browser released in August
          1996”</a>. It was, in Eich’s words, <a className="signpost" href={computerworldInterview}>“Microsoft’s
            reverse-engineering of
            it”</a>, under another name because <a className="signpost" href={infoworldInterview}>“Microsoft
              couldn’t get a license from Sun”</a>; the trademark was Sun’s, issued on 6 May
        1997. <a className="signpost" href={javaScriptLanguage}>“These differences made it difficult for developers to
          make their websites work well in both browsers”</a>, and pages
        wore <a className="signpost" href={javaScriptLanguage}>“best viewed in
          Netscape”</a> and <a className="signpost" href={javaScriptLanguage}>“best viewed in Internet
            Explorer”</a> logos for years.</p>
      <p className="paragraph muted-ink hyphenated">Netscape’s answer was a standards body that was not the
        W3C: <a className="signpost" href={javaScriptLanguage}>“In November 1996, Netscape submitted JavaScript to Ecma
          International, as the starting point for a standard specification that all browser vendors could conform
          to.”</a> Ecma, founded as the European Computer Manufacturers Association, numbers its standards, and ECMA-262
        is the number it gave the language. The name came from the same trademark:
        Ecma <a className="signpost" href={infoworldInterview}>“couldn’t get anybody to donate a trademark that was
          agreeable to all
          parties”</a>, so, Eich says, <a className="signpost" href={infoworldInterview}>“they ended up inventing
            ECMAScript, which sounds a little like a skin disease”</a>. His reading of the whole episode is that the
        browser war <a className="signpost" href={computerworldInterview}>“forced premature standardization after a
          furious period of innovation”</a>.</p>
      <p className="paragraph muted-ink hyphenated">The specification tells its own origin.
        It <a className="signpost" href={fifthEdition}>“is based on several originating technologies, the most well
          known being JavaScript (Netscape) and JScript
          (Microsoft)”</a>; <a className="signpost" href={fifthEdition}>“The
            development of this Standard started in November 1996”</a>, and the first edition
        was <a className="signpost" href={fifthEdition}>“adopted by the Ecma General Assembly of June 1997”</a>.
        Ecma sent it to ISO under the fast-track procedure, where it became ISO/IEC 16262 in April 1998. The
        second edition, in 1998, kept the two aligned, with
        changes <a className="signpost" href={fifthEdition}>“editorial in nature”</a>. The third, adopted in
        December 1999, <a className="signpost" href={fifthEdition}>“introduced powerful regular expressions,
          better string handling, new control statements, try/catch exception
          handling”</a>. <a className="signpost" href={ecma262Editions}>Ecma’s own list</a> gives the three: June 1997,
        August 1998, December 1999.</p>
      <p className="paragraph muted-ink hyphenated">What the standard fixed was the core
        language. <a className="signpost" href={computerworldInterview}>“The Ecma standard codifies just the core
          language, not the DOM,”</a> Eich
        says, <a className="signpost" href={computerworldInterview}>“and many people think of the DOM as
          ‘JavaScript’.”</a> The objects a script uses to reach the page stayed each browser’s own. Eich
        had <a className="signpost" href={infoworldInterview}>“an early version of the DOM that was somewhat
          proprietary; not all of it got standardized in the
          W3C”</a>, so the gulf between the browsers outlived the standard. The
        third edition is the JavaScript the web ran on for a
        decade: <a className="signpost" href={fifthEdition}>“since publication of the third edition, ECMAScript
          has achieved massive adoption in conjunction with the World Wide Web where it has become the
          programming language that is supported by essentially all web browsers”</a>. It then stood still for
        ten years, which is the 2009 moment.</p>
    </FullerStory>
  </YearMoment>;
