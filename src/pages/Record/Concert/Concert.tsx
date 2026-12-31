import {FC} from 'react';
import {calendar} from '../calendar';
import {concertParagraphs} from '../concertParagraphs';
import {CarriedLink} from '@navigation/carriedLink';
import '../Record.css';
import './Concert.css';

export const Concert: FC = () =>
  <section className="concert trim-rule-above" aria-labelledby="the-concert">
    <h2 className="record-title title" id="the-concert">The concert</h2>
    <p className="paragraph hyphenated">Berners-Lee’s 1989 proposal made one requirement central: existing systems had
      to be linked together without any central control, because at CERN systems <a className="signpost"
      href="https://www.w3.org/History/1989/proposal.html">“start
        isolated and then merge”</a>. Nobody would be told how to file their work; what spread would be linked. The
      web’s three languages grew the same way, and it took the standards bodies eighteen years to write that rule down:
      adopt what has spread and proved itself.</p>
    <p className="paragraph hyphenated">He solved one problem and wrote down which he would not. The 1989 proposal put
      portability ahead of graphics; the 1990 one listed what the project will not aim to do, among it <a
      className="signpost" href="https://www.w3.org/History/19921103-hypertext/hypertext/WWW/Proposal.html">“research
        into fancy multimedia facilities such as sound and video”</a>. CERN gave it away, and what was free spread. On
      30 April 1993 its directors declared the technology free for anyone to use, and in December 1994, with the Large
      Hadron Collider to build, CERN stopped developing the web and passed the work to INRIA, France’s national
      computing research institute, and the newly founded W3C.</p>
    <p className="paragraph hyphenated">The other two languages came the same way, from needs HTML had left open. The
      look was a need Berners-Lee had set aside; nine style sheet languages were proposed for it between 1993 and 1996,
      and two of the nine <a className="signpost" href="https://www.wiumlie.no/2006/phd/#ch-postweb">“formed the basis
        for CSS”</a>. Neither of his proposals mentions a language running in the page. Netscape needed a page that
      could respond, and the glue language whose first interpreter was written in about ten days became the web’s third
      language.</p>
    <p className="paragraph hyphenated">In 2007 the W3C wrote down how HTML should grow. One line of the <a
      className="signpost" href="https://www.w3.org/TR/html-design-principles/">HTML Design Principles</a> is the rule
      this whole record obeys: <a className="signpost" href="https://www.w3.org/TR/html-design-principles/">“When a
        practice is already widespread among authors, consider adopting it rather than forbidding it or inventing
        something new.”</a> Another says the same about technology: <a className="signpost"
      href="https://www.w3.org/TR/html-design-principles/">“If
          there is already a widely used and implemented technology covering particular use cases”</a>, then <a
      className="signpost" href="https://www.w3.org/TR/html-design-principles/">“consider specifying that technology
            in preference to inventing something new for the same purpose.”</a> The web had worked by them since 1994,
      and the moments above show how: when one language could not yet do a job, another did it, and the standard later
      adopted what had spread.</p>
    <p className="paragraph hyphenated">The first language to cover for the others was HTML. Browsers invented tags
      faster than any specification could define them, and the first HTML standard, <a className="signpost"
      href="https://www.rfc-editor.org/rfc/rfc1866">RFC
        1866</a> in November 1995, wrote down the features already in common use before June 1994. Among those features
      was presentation. Markup carried fonts, colors and columns because nothing else could; FONT FACE and BGCOLOR are
      the tags Raggett names as
      ones <a className="signpost" href="https://www.w3.org/People/Raggett/book4/ch02.html">“which
        control stylistic aspects of a document”</a>. It kept carrying them until CSS 1 was finished in December 1996,
      and the browsers caught up with it over the years that followed. The principles name what that separation was
      for: <a className="signpost" href="https://www.w3.org/TR/html-design-principles/">“HTML should allow separation of
        content and presentation.”</a> HTML allowed it once there was a language to separate presentation into.</p>
    <p id={concertParagraphs.styleInScript} className="paragraph hyphenated" tabIndex={-1}>Script covered for style
      twice. The first time was Navigator 4, which ran CSS as script,
      as <CarriedLink className="signpost" to={`#${calendar.headings.vendorTags.id}`}>the 1996
        moment</CarriedLink> tells, and also let developers write JavaScript Style Sheets, bypassing CSS entirely.
      JavaScript Style Sheets did not survive the browser. The second time was 2014, when Christopher Chedeau listed
      Facebook’s <a className="signpost"
      href="https://speakerdeck.com/vjeux/react-css-in-js">“Problems
        with CSS at scale 1. Global Namespace 2. Dependencies 3. Dead Code Elimination 4. Minification”</a> and <a
      className="signpost" href="https://speakerdeck.com/vjeux/react-css-in-js">“5. Sharing Constants 6.
          Non-deterministic Resolution 7. Isolation”</a>, and proposed writing styles in script, where <a
      className="signpost" href="https://speakerdeck.com/vjeux/react-css-in-js">“All your styles are local JS
            variables and you can export them if you want to”</a>. He was careful about what he was claiming: <a
      className="signpost" href="https://speakerdeck.com/vjeux/react-css-in-js">“My goal with this talk is not to
              convince you that you should drop CSS and use JS instead.”</a> The seven problems were real, and the
      platform answered the last of them, isolation, in its own language. Shadow DOM, in MDN’s
      words, <a className="signpost"
      href="https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM">“enables
        you to attach a DOM tree to an element, and have the internals of this tree hidden from JavaScript and CSS
        running in the page”</a>. The boundary runs both ways: the page’s styles stay out, and the component’s stay in.
      The browsers had been doing this for themselves all along: <a className="signpost"
      href="https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM">“Before
        shadow DOM was made available to web developers, browsers were already using it to encapsulate the inner
        structure of an element.”</a> A video element’s controls live there.</p>
    <p id={concertParagraphs.customElements} className="paragraph hyphenated" tabIndex={-1}>Script covered for structure
      too. When interfaces became applications, builders needed components, self-contained pieces carrying structure,
      style and behavior together, and in 2013 script built them because markup had no such thing. The HTML Standard’s
      answer is custom elements, which <a className="signpost"
      href="https://html.spec.whatwg.org/multipage/custom-elements.html">“provide a way for
        authors to build their own fully-featured DOM elements”</a>. The one rule on their names is that a custom
      element’s name contains a hyphen, which <a className="signpost"
      href="https://html.spec.whatwg.org/multipage/custom-elements.html">“is
        used for namespacing and to ensure forward compatibility”</a>: a built-in element can never be called my-menu,
      so a page’s own elements and the platform’s cannot collide. The standard describes the feature as part of an
      effort to <a className="signpost" href="https://html.spec.whatwg.org/multipage/custom-elements.html">“rationalise
        the platform”</a>, explaining the built-in elements in terms of the same low-level parts an author can now use.
    </p>
    <p className="paragraph hyphenated">Script took on making the document last. The single-page application made the
      HTML in the browser, and server rendering, the oldest technique on the record, came back beside it, refined into
      islands, a name that <a className="signpost" href="https://jasonformat.com/islands-architecture/">“was coined by
        Etsy’s frontend architect Katie Sylor-Miller”</a>. The Practice page weighs the two, and the Behavior story
      counts the costs. For the method, the case differs from the others in one way: the platform has not closed it, and
      both ways are in use.</p>
    <p className="paragraph hyphenated">Under those four cases runs one about who set the language. At first each side
      tried to set it alone. The browsers that shipped first thought they were defining it. In 1996 Netscape argued that
      if users liked one of its inventions <a className="signpost"
      href="https://www.w3.org/People/Raggett/book4/ch02.html">“the market would
        drive it to become a de facto standard”</a>. Raggett wrote that this was <a className="signpost"
      href="https://www.w3.org/People/Raggett/book4/ch02.html">“precisely
          this sequence of events that Dave Raggett and the World Wide Web Consortium were trying to avoid”</a>. The
      standards bodies made the opposite choice and spent years on an XML replacement for HTML. In June 2004 the W3C’s
      own workshop voted fourteen to eight against extending HTML and CSS instead, and the W3C put no resources into it.
    </p>
    <p className="paragraph hyphenated">Each choice got its result, and the people who made them changed course. The
      browser makers wrote the specification they were shipping, and the HTML Standard they produced made it a principle
      that when the two disagree, the specification changes to match what ships. The language’s committee learned it in
      2008, when Eich’s Harmony set the terms as two interoperable implementations. CSS learned it in 2011, when 2.1 was
      finished against nine thousand tests and Glazman wrote that <a className="signpost"
      href="https://www.w3.org/2011/05/css-pr.html.en">“Time
        ensured quality and interoperability.”</a> Once the browsers followed the standards and the standards followed
      the browsers, the iterations got shorter: CSS by modules instead of one document, the language by an edition a
      year instead of one in ten, HTML as a living standard. A standard came to mean what two browsers already did,
      written down.</p>
    <p className="paragraph hyphenated">Read together, the moments are one method. A need arrives that the right
      language cannot yet meet. The language that can, usually script, meets it first, and the result is useful and
      costly: a page that cannot be read without a program, styles that cannot be found in a style sheet. The platform
      then learns the answer in the language it belonged to, and the language that covered for it can stop. Not every
      case closes. Where the HTML is made is still a choice, and each answer has its costs. The principles say in what
      order the people involved count when that choice is hard: <a className="signpost"
      href="https://www.w3.org/TR/html-design-principles/">“consider
        users over authors over implementors over specifiers over theoretical purity.”</a> The record runs from
      1989, and the method is still at work. Three of its answers are recent. Server components were announced in
      December 2020. Invoker commands have
      been in every engine since December 2025, and @scope since March 2026.</p>
  </section>;
