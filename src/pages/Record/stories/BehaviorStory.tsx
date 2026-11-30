import {FC} from 'react';
import {classNames} from '@components';
import {attributionLook, quotationLook, quoteLook} from '@components/Quotation';

export const BehaviorStory: FC = () =>
  <>
    <figure className={quotationLook}>
      <blockquote><p className={classNames(quoteLook, 'paragraph')}>
        With a scripting language like JS that could touch elements of the page, change their properties, and respond to
        events, we envisioned a much livelier Web consisting of pages that acted more like applications.
      </p></blockquote>
      <figcaption className={attributionLook}><a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">Brendan Eich, in Computerworld’s A-Z of Programming Languages</a></figcaption>
    </figure>
    <p className="paragraph">Each of Eich’s three verbs is something a script could do once the server had sent the
      page. What follows is how script went from changing that page, at Netscape in 1995, to holding a program’s state
      and events.</p>
    <p className="paragraph">In April 1995 Brendan Eich joined Netscape to put a programming language in the browser,
      and in about ten days of May he wrote the interpreter. The need, in his words, was
      that <a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">“the lack of programmability of Web pages made them static, text-heavy, with at best images in tables or floating on the right or left”</a>. Netscape had two audiences in mind, component authors writing Java and the scripters, <a className="signpost" href="https://brendaneich.com/2008/04/popularity/">“amateur or pro, who would write code directly embedded in HTML”</a>, and the language was for the second, a <a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">“glue language”</a> for <a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">“the Web designers and part time programmers who were building Web content from components such as images, plugins, and Java applets”</a>. You could, he said, <a className="signpost" href="https://www.infoworld.com/article/2653798/javascript-creator-ponders-past--future.html">“buy it by the yard”</a>. Some early adopters, <a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">“even in late 1995”</a>, built applications from script and frames, but <a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">“the means to communicate with servers generally involved reloading whole Web pages”</a>.</p>
    <p className="paragraph">Microsoft answered in August 1996 with JScript in Internet Explorer 3, the two dialects
      differed, and <a className="signpost" href="https://en.wikipedia.org/wiki/JavaScript">“These differences made it
        difficult for developers to make their websites work well in both browsers”</a>.
      So <a className="signpost" href="https://en.wikipedia.org/wiki/JavaScript">“In November 1996, Netscape
        submitted JavaScript to Ecma International, as the starting point for a standard specification that all
        browser vendors could conform to”</a>, and Ecma, the European standards body, adopted the first edition of
      the standard, named ECMAScript, as ECMA-262 in June 1997. Eich’s own reading is that the browser
      war <a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">“forced premature standardization after a furious period of innovation”</a>. The standard <a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">“codifies just the core language, not the DOM”</a>, the DOM being the objects a script uses to reach the page, so those stayed each browser’s own. The third edition, in December 1999, became the JavaScript the web ran on for a decade, <a className="signpost" href="https://262.ecma-international.org/5.1/">“the programming language that is supported by essentially all web browsers”</a>, and then the standard stood still.</p>
    <p className="paragraph">The language’s committee spent the next years on a fourth edition too large to agree on,
      and by 2008 it had been split for over a year. That August Eich wrote to its list
      that <a className="signpost" href="https://web.archive.org/web/2015/https://mail.mozilla.org/pipermail/es-discuss/2008-August/006837.html">“A split committee is good for no one and nothing, least of all any language specs that might come out of it”</a>, and it agreed to <a className="signpost" href="https://web.archive.org/web/2015/https://mail.mozilla.org/pipermail/es-discuss/2008-August/006837.html">“target two interoperable implementations by early next year”</a>. The fifth edition came in December 2009 and the sixth, with classes and modules, in June 2015, and since then an edition has shipped every year, admitting a feature only with <a className="signpost" href="https://tc39.es/process-document/">“Two compatible implementations which pass the Test262 acceptance tests”</a>, Test262 being the shared test suite every engine runs. The language that had been standardized too early now moves only on what two engines have already proved.</p>
    <p className="paragraph">Meanwhile the pages had changed. In February 2005 Jesse James Garrett wrote down what the
      pages Google had just shipped were doing. Desktop
      applications <a className="signpost" href="https://web.archive.org/web/20071002213206/http://www.adaptivepath.com/ideas/essays/archives/000385.php">“have a richness and responsiveness that has seemed out of reach on the Web”</a>, because in the classic model most actions send a request to the server and <a className="signpost" href="https://web.archive.org/web/20071002213206/http://www.adaptivepath.com/ideas/essays/archives/000385.php">“the user waits some more”</a>. The new pages put an engine in the page instead, with <a className="signpost" href="https://web.archive.org/web/20071002213206/http://www.adaptivepath.com/ideas/essays/archives/000385.php">“JavaScript binding everything together”</a>, and he named the pattern Ajax. He claimed practicality, not invention, <a className="signpost" href="https://web.archive.org/web/20071002213206/http://www.adaptivepath.com/ideas/essays/archives/000385.php">“Neither Adaptive Path nor Google invented Ajax”</a>: the object behind it, which became XMLHttpRequest, had shipped in Internet Explorer 5 in 1999, and what was new was <a className="signpost" href="https://web.archive.org/web/20071002213206/http://www.adaptivepath.com/ideas/essays/archives/000385.php">“the prominent use of these techniques in real-world applications to change the fundamental interaction model of the Web”</a>. The browsers still differed in the objects a script used to reach the page, so libraries came before frameworks to hide the differences: Prototype in 2005, which <a className="signpost" href="https://prototypejs.org/">“smooths over the rough edges of cross-browser development”</a>, and jQuery in 2006, <a className="signpost" href="https://jquery.com/">“an easy-to-use API that works across a multitude of browsers”</a>. Eich’s summary of the era: <a className="signpost" href="https://web.archive.org/web/20191215100745/https://www.computerworld.com/article/3458282/the-a-z-of-programming-languages-javascript.html">“JS was the tap root.”</a></p>
    <p className="paragraph">Then the frameworks came to organize what the script was building, and each moved more of
      the page into it. AngularJS said in 2010 that HTML <a className="signpost" href="https://angularjs.org/">“falters
        when we try to use it for declaring dynamic views in web-applications”</a>, and answered
      with <a className="signpost" href="https://en.wikipedia.org/wiki/AngularJS">“two-way data-binding that allowed
        for the automatic synchronization of models and views”</a>: change the data and the page changes, change the
      page and the data changes. A framework is a program that owns the page’s structure and calls your code,
      the reverse of a library, which your code calls. React, built from components, self-contained pieces of
      the interface, said in 2013 that what a component’s render returns
      is <a className="signpost" href="https://legacy.reactjs.org/blog/2013/06/05/why-react.html">“a lightweight
        description of what the DOM should look like”</a>, and redrew the page from it. By then the single-page
      application, a page that never reloads, had moved the whole document into the program, and the
      frameworks rebuilt the document’s own habits by hand: links as components, the back button as state,
      routers and scroll managers for what the browser had shipped for twenty years. As the applications
      grew, Osmani and Miller’s survey of rendering for Chrome put the cost in one
      line: <a className="signpost" href="https://web.dev/rendering-on-the-web/">“the amount of JavaScript
        required tends to grow as an application grows.”</a></p>
    <p className="paragraph">In October 2016 Next.js opened
      as <a className="signpost" href="https://vercel.com/blog/next">“a small framework for server-rendered universal
        JavaScript webapps”</a>, and the program went second again: rendering on the server, SSR for short, sent the
      markup, and hydration attached the listeners to it afterwards. Islands, which Jason Miller documented in 2020
      and credits to Etsy’s Katie
      Sylor-Miller, <a className="signpost" href="https://jasonformat.com/islands-architecture/">“render HTML pages
        on the server, and inject placeholders or slots around highly dynamic regions”</a>, so
      that <a className="signpost" href="https://jasonformat.com/islands-architecture/">“individual regions of
        the page become interactive without anything else on the page needing to be loaded first”</a>, and
      React’s server components, announced in December 2020 and stable in Next.js by May 2023, let
      components run on the server and send what they render rather than their code. The regions that must
      respond keep their script, and Miller says what the pattern returns to: progressive enhancement, a
      page that works as plain HTML first with script added where it
      helps, <a className="signpost" href="https://jasonformat.com/islands-architecture/">“to which we’re
        essentially adding SSR hydration”</a>. The survey’s
      authors <a className="signpost" href="https://web.dev/rendering-on-the-web/">“encourage developers
        to consider server-side rendering or static rendering over a full rehydration approach”</a>.</p>
    <p className="paragraph">What follows from that is a trade, and the moments count one side of it. Script was built
      to work on a page that already existed. The single-page application had it make the HTML in the browser, and the
      costs grew with the applications: pages that stayed blank until the script ran, a document that a crawler which
      doesn’t run script could not read, the back button rebuilt by hand. Its gains, a page served as plain files and
      state kept as the reader moves around, are this site’s reading of the same moments, and the Practice page weighs
      the two. The platform took in what the scripts had proved, XMLHttpRequest into every browser and custom elements
      into the HTML Standard, and the language’s own committee learned to move only on two implementations. Server
      rendering then sent the document first again, and Osmani and Miller’s survey, written for Chrome, leans that
      way: <a className="signpost" href="https://web.dev/rendering-on-the-web/">“It’s fine to mostly ship HTML with
        minimal JavaScript to get an experience interactive.”</a> Inside the program, either way, the state is what is
      true right now, an event is what just happened, and the page is drawn from the two. That is the program’s
      core. Keep it apart from a framework such as React, and the framework can change around it while the core
      stays. The tables here are built twice, once in plain HTML, CSS and JavaScript and once in React on the same
      three, so the line between the platform and a framework stays visible.</p>
  </>;
