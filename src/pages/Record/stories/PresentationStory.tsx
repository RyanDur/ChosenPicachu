import {FC} from 'react';
import {classes} from '@components';
import {attributionLook, quotationLook, quoteLook} from '@components/Quotation';
import {practiceAddress} from '@pages/Practice';
import {CarriedLink} from '@navigation/carried-link';

export const PresentationStory: FC = () =>
  <>
    <figure className={quotationLook}>
      <blockquote><p className={classes.of(quoteLook, 'paragraph')}>
        The separation of HTML from CSS makes it easier to maintain sites, share style sheets across pages, and tailor
        pages to different environments.
      </p></blockquote>
      <figcaption className={attributionLook}><a className="signpost" href="https://web.archive.org/web/20141221170539/https://www.w3.org/standards/webdesign/htmlcss.html">the W3C, on HTML and CSS</a></figcaption>
    </figure>
    <p className="paragraph">That separation is the rule this story ends on: the look lives in the style sheet. What
      follows is how the web came to keep it.</p>
    <p className="paragraph">In February 1994 Paul Wain of Brunel University asked the www-talk list, then the web’s
      main mailing list, why Mosaic put a blank line in his nested menus when Lynx, a text-only browser, did not, and
      whether there was anything he could do about it. Marc Andreessen, one of Mosaic’s programmers, told him it
      was <a className="signpost" href="http://1997.webhistory.org/www.lists/www-talk.1994q1/0648.html">“a rendering
        choice made by the browser”</a>,
      mocked <a className="signpost" href="http://1997.webhistory.org/www.lists/www-talk.1994q1/0648.html">“the ‘ha
        ha, you can’t control what your documents look like in HTML’ philosophy”</a>, and answered the
      question: <a className="signpost" href="http://1997.webhistory.org/www.lists/www-talk.1994q1/0648.html">“What can
        you do about it? Probably nothing.”</a> Then he named the pressure behind it,
      the <a className="signpost" href="http://1997.webhistory.org/www.lists/www-talk.1994q1/0648.html">“hordes
        (literally) of people”</a> who wanted to control what their documents looked
      like <a className="signpost" href="http://1997.webhistory.org/www.lists/www-talk.1994q1/0648.html">“in ways that
        would be trivial in TeX, Microsoft Word, and every other common text processing environment”</a>, and signed
      off: <a className="signpost" href="http://1997.webhistory.org/www.lists/www-talk.1994q1/0648.html">“Sorry, you’re
        screwed.”</a> HTML said what a thing was and nothing about how it looked, and the authors arriving by the
      thousand wanted the second as much as the first.</p>
    <p className="paragraph">The browsers gave them the look as tags, because tags were what a browser could ship by
      itself. Three days after Håkon Wium Lie published his style sheet draft, Andreessen announced the first beta of
      Mozilla, which became Netscape Navigator, and its answer to the same authors was new elements, center among
      them, <a className="signpost" href="https://www.w3.org/Style/LieBos2e/history/Overview.html">“and more tags were
        to follow shortly”</a>. Netscape, Jay Hoffmann
      writes, <a className="signpost" href="https://thehistoryoftheweb.com/look-back-history-css/">“simply extended
        HTML to include presentational, unstandardized HTML tags that could be used to design web pages”</a>,
      and <a className="signpost" href="https://thehistoryoftheweb.com/look-back-history-css/">“it wasn’t long
        before web pages lost all semantic value”</a>. FONT made it into HTML 3.2 itself in January 1997. Where
      the tags ran out,
      designers <a className="signpost" href="https://thehistoryoftheweb.com/the-rise-of-css/">“leaned on
        HTML data tables (or spacer gifs), which allowed them to lay things out to exact dimensions”</a>, a
      spacer gif being an invisible image stretched to hold space. Hoffmann’s verdict on the era is
      that <a className="signpost" href="https://thehistoryoftheweb.com/the-rise-of-css/">“at one time,
        not using CSS was actually a best practice.”</a></p>
    <p className="paragraph">Lie had published the draft on 10 October 1994 because Dave Raggett, then writing HTML
      3.0, <a className="signpost" href="https://www.w3.org/Style/LieBos2e/history/Overview.html">“had realized that
        HTML would and should never turn into a page description language and that a more purpose-built mechanism was
        needed to satisfy requirements from authors”</a>. A page description language, like PostScript, fixes every mark
      on the page; the draft gave
      authors <a className="signpost" href="https://www.w3.org/People/howcome/p/cascade.html">“stylistic influence
        without resorting to page description languages”</a>, and settled the fight Andreessen had named in one
      line: <a className="signpost" href="https://www.w3.org/People/howcome/p/cascade.html">“if conflicts arise
        the user should have the last word, but one should also allow the author to attach style hints”</a>.
      Bert Bos answered it from Argo, a browser he was building for scholars, and the two joined forces. Lie
      and Bos name the one thing that set their language apart from the other proposals of those years: on
      the web the look of a document could not be set by the author or the reader alone, so their wishes,
      and what the device and the browser could do, had to
      be <a className="signpost" href="https://www.w3.org/Style/LieBos2e/history/Overview.html">“combined,
        or ‘cascaded,’ in some way”</a>. CSS1 became a Recommendation, the W3C’s word for a finished
      standard, on 17 December 1996, and the settlement is the first thing its abstract
      states: <a className="signpost" href="https://www.w3.org/TR/REC-CSS1-961217">“authors can attach a
        preferred style sheet, while the reader may have a personal style sheet”</a>.</p>
    <p className="paragraph">Internet Explorer 3 had shipped CSS four months before the Recommendation, with most of the
      fonts and colors and little of the box model, the rules for how an element’s content, padding, border and margin
      add up to its size.
      Netscape <a className="signpost" href="https://www.w3.org/Style/LieBos2e/history/Overview.html">“had been
        sceptical towards style sheets”</a>, and its Navigator 4 ran CSS
      by <a className="signpost" href="https://www.w3.org/Style/LieBos2e/history/Overview.html">“translating CSS
        rules into snippets of Javascript”</a>, a set of features its
      developers <a className="signpost" href="https://www.w3.org/Style/LieBos2e/history/Overview.html">“did not
        have time to fully test”</a>; it also let authors write JavaScript Style
      Sheets, <a className="signpost" href="https://www.w3.org/Style/LieBos2e/history/Overview.html">“thereby bypassing
        CSS entirely”</a>. The standard had fixed the language and not the rendering. The same style sheet produced
      different pages, and
      in <a className="signpost" href="https://thehistoryoftheweb.com/the-rise-of-css/">“the chaotic years of mixed
        browser support, CSS became pretty unpopular among web designers”</a>. So the next decade was the browsers
      catching up with a document finished in 1996, and the catching up was done by tests. The CSS1 Test Suite grew out
      of the private suite Eric Meyer had built for his compatibility charts; Tim Boland of NIST
      went <a className="signpost" href="https://www.w3.org/Style/CSS/Test/CSS1/current/tsack.html">“to the effort of
        identifying more than five hundred testable statements in the CSS1 specification”</a>; and Todd Fahrner’s
      box-model acid test told every vendor what passing
      meant, <a className="signpost" href="https://www.w3.org/Style/CSS/Test/CSS1/current/test5526c.htm">“All
        discrepancies should be traceable to CSS1 implementation shortcomings.”</a> None of 1998’s browsers managed it.
      Tantek Çelik’s doctype switch, which read a page’s doctype to choose between a browser’s old rendering and the
      standard one, let a browser keep its old bugs for old pages and render new pages by the book, and his team’s
      Internet Explorer 5 for the Macintosh, in March 2000, was by Hoffmann’s
      account <a className="signpost" href="https://thehistoryoftheweb.com/look-back-history-css/">“the first browser
        with full CSS Level 1 support”</a>.</p>
    <p className="paragraph">In October 2002 Douglas Bowman relaunched Wired
      News <a className="signpost" href="https://meyerweb.com/eric/thoughts/2002/10/11/wired-with-standards/">“using no
        tables to lay out the page, but instead applying CSS to XHTML”</a>, on a site
      that <a className="signpost" href="https://web.archive.org/web/2003/http://devedge.netscape.com/viewsource/2002/wired-interview/">“draws between 20 and 25 million page views every month”</a>. He had been one of the table layout’s masters, <a className="signpost" href="https://web.archive.org/web/2003/http://devedge.netscape.com/viewsource/2002/wired-interview/">“nesting them in intricate ways to produce any layout or effect that could be imagined”</a>, and he counted what the separation bought: <a className="signpost" href="https://web.archive.org/web/2003/http://devedge.netscape.com/viewsource/2002/wired-interview/">“A few changes to the CSS can completely alter the presentation of thousands of pages.”</a> He counted the cost too, <a className="signpost" href="https://web.archive.org/web/2003/http://devedge.netscape.com/viewsource/2002/wired-interview/">“as much as 14% of our users”</a> on browsers that would get the unstyled page. Seven months later Dave Shea opened the CSS Zen Garden with one rule, <a className="signpost" href="https://csszengarden.com/">“You may modify the style sheet in any way you wish, but not the HTML.”</a> He had built it because <a className="signpost" href="https://csszengarden.com/pages/about/">“the widespread perception of CSS was as a language capable only of boxy and boring design”</a>, and hundreds of designers answered with hundreds of designs on one document, which they used, Hoffmann writes, <a className="signpost" href="https://thehistoryoftheweb.com/the-rise-of-css/">“to show their bosses and clients what CSS could do”</a>. Lie’s 1994 draft had shown the idea as a two-line style sheet that mixed the New York Times’ style with Le Monde’s; the garden was that example, industrialized.</p>
    <p className="paragraph">The W3C declared CSS 2.1 finished on 7 June 2011, thirteen years after CSS 2, under the
      headline <a className="signpost" href="https://www.w3.org/2011/05/css-pr.html.en">“Cascading Style Sheets Standard
        Boasts Unprecedented Interoperability”</a>. The release says why it took so
      long, <a className="signpost" href="https://www.w3.org/2011/05/css-pr.html.en">“it took many years for
        implementations and the specification to converge”</a>, and what did the
      converging: <a className="signpost" href="https://www.w3.org/2011/05/css-pr.html.en">“More than 9000 CSS
        tests have made it easier for designers to create style sheets that work across browsers, and across
        devices.”</a> The same day the W3C published a module, Color Level 3, as a Recommendation and said
      it <a className="signpost" href="https://www.w3.org/2011/05/css-pr.html.en">“expects future additions
        to CSS to be organized as independent modules, allowing smaller, more focused feature sets to
        progress and stabilize at their own pace”</a>. CSS1 had been declared finished while no browser
      rendered all of it. CSS 2.1 was declared finished with nine thousand tests behind it, and the
      language has shipped in pieces ever since.</p>
    <p className="paragraph">In November 2014, a year after components had arrived in script, Christopher Chedeau’s talk
      at NationJS cataloged the problems of CSS at Facebook’s scale, and the look followed the structure into the
      program; his own summary is that
      it <a className="signpost" href="https://blog.vjeux.com/2014/javascript/react-css-in-js-nationjs.html">“attempts
        to show that CSS has fundamental flaws and writing styling in JS solves most of the problem without even
        trying”</a>. Netscape had run that experiment in Navigator 4, and this time the industry’s weight was behind it.
      The platform answered the same needs in the style sheet. Custom properties, variables written in CSS itself,
      took over the theme variables. Shadow DOM gave a component’s styles a boundary,
      since <a className="signpost" href="https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM">“the styles defined in the shadow DOM tree are scoped to that tree, so just as page styles don’t affect elements in the shadow DOM, shadow DOM styles don’t affect elements in the rest of the page”</a>. And @scope, which limits a rule to one part of the page and <a className="signpost" href="https://developer.mozilla.org/en-US/docs/Web/CSS/@scope">“works across the latest devices and browser versions”</a> since March 2026, is the newest arrival in the same direction.</p>
    <p className="paragraph">A rule follows from that too, and the story says why it holds. The look left the markup
      because tags could not do what authors needed, and every hack since has marked a need the style sheet could not
      yet meet: the tables and spacer gifs of the nineties, the styles written in script after 2014. Each time the
      platform took the need into the style sheet, and the hack could go: layout in CSS2, custom properties and @scope
      for the components. What the style sheet gives that the markup never could is the cascade. The author’s style
      sheet, the reader’s and the browser’s combine, the settlement CSS1 opened with, and one document can be
      presented <a className="signpost" href="https://www.w3.org/TR/1998/REC-CSS2-19980512/">“to visual browsers, aural
        devices, printers, braille devices, handheld devices”</a>. At Wired News, Bowman found his
      pages <a className="signpost" href="https://web.archive.org/web/2003/http://devedge.netscape.com/viewsource/2002/wired-interview/">“dramatically more accessible, without much concentrated effort at making it so”</a>. So the rule: the look lives in the style sheet. <CarriedLink className="signpost" to={practiceAddress.of('Presentation')}>The Practice page’s Presentation tab</CarriedLink> says how this site keeps that rule: what sits beside a component and what is shared. What the rule costs is a look the style sheet cannot yet express without a workaround. The workaround stays beside the rule it stands in for, and goes when the platform catches up, as it has each time so far.</p>
  </>;
