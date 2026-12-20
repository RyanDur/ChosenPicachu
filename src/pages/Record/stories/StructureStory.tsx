import {FC} from 'react';
import {classes} from '@components';
import {attributionLook, quotationLook, quoteLook} from '@components/Quotation';

export const StructureStory: FC = () =>
  <>
    <figure className={quotationLook}>
      <blockquote><p className={classes.of(quoteLook, 'paragraph')}>
        It is not a programming language, but rather a language that identifies the meaning, purpose, and structure of
        text within a document.
      </p></blockquote>
      <figcaption className={attributionLook}><a className="signpost" href="https://html.com/html5/">html.com, on
        HTML</a></figcaption>
    </figure>
    <p className="paragraph">The rule this story ends on follows from that definition: choose the element that means
      what the content is. What follows is how HTML became that kind of language.</p>
    <p className="paragraph">In March 1989 Tim Berners-Lee had a problem to solve at CERN, and a language was the
      smallest part of it. Several thousand people, spread across institutes and experiments and staying about two years
      each, could not find what the last ones had written
      down; <a className="signpost" href="https://www.w3.org/History/1989/proposal.html">“often, the information has
        been recorded, it just cannot be found”</a>. His proposal asked for a system in
      which <a className="signpost" href="https://www.w3.org/History/1989/proposal.html">“generality and portability
        are more important than fancy graphics techniques”</a>, and set one requirement above the
      rest: <a className="signpost" href="https://www.w3.org/History/1989/proposal.html">“a new system must
        allow existing systems to be linked together without requiring any central control or coordination”</a>.
      So when he came to write the markup the next year, he did not design it. He took the tags from CERN’s
      guide to SGML, the markup standard publishers and technical writers already used, so that they would
      recognize them, and the page that keeps the list says the headings’ definition
      is <a className="signpost" href="https://info.cern.ch/hypertext/WWW/MarkUp/Tags.html">“completely
        historical, deriving from the AAP tag set”</a>, the Association of American Publishers’ tags. He did
      not like the grammar, and said so in a
      parenthesis, <a className="signpost" href="https://www.w3.org/People/Berners-Lee/1991/08/art-6484.txt">“SGML (ugh!
        but standard)”</a>. Standard counted for more than taste.</p>
    <p className="paragraph">One tag was his own. Links inside a document were already for sale, and the 1990 proposal
      he wrote with Robert Cailliau budgets licenses for two commercial hypertext systems. What those systems could not
      do fits in one line of that
      proposal: <a className="signpost" href="https://www.w3.org/History/19921103-hypertext/hypertext/WWW/Proposal.html">“Nodes do not need to be on the same machine: links may point across machine boundaries.”</a> The anchor carried an address, with the access method, the machine and the path inside it, so a browser could fetch the page from wherever it lived, and the project could aim <a className="signpost" href="https://www.w3.org/People/Berners-Lee/1991/08/art-6484.txt">“to allow links to be made to any information anywhere”</a>. Each server served its own documents and nothing more; the proposal says it <a className="signpost" href="https://www.w3.org/History/19921103-hypertext/hypertext/WWW/Proposal.html">“has nothing to know about other servers or other webs and can be kept simple”</a>. That was the 1989 requirement made into markup. Nobody kept an index. The commercial systems kept every link in one database, so every link worked; his kept none, so a link could break, and anyone could add a page without asking. A web was pages pointing at pages, and <a className="signpost" href="https://www.w3.org/People/Berners-Lee/1991/08/art-6487.txt">“making a web is as simple as writing a few SGML files which point to your existing data”</a>. The first anchor even carried a TYPE for the relationship a link describes, the job rel does today.</p>
    <p className="paragraph">In August 1991 he posted the project to a newsgroup, and the whole specification of HTML
      was the program that read the tags and a one-page list. He had expected people to need an
      editor; <a className="signpost" href="https://worldwideweb.cern.ch/worldwideweb/">“it turned out that people were
        quite happy to write HTML by hand”</a>. Then they wrote browsers, and each browser added to the language. Dave
      Raggett, who wrote HTML+, his proposal for the next HTML, records
      that <a className="signpost" href="https://www.w3.org/People/Raggett/book4/ch02.html">“During 1993 and early
        1994, lots of browsers had added their own bits to HTML; the language was becoming ill-defined”</a>. Marc
      Andreessen brought the IMG tag of Mosaic, the browser that made the web popular, to the mailing list while
      the others were still debating how images should go into a page, shipped it as proposed, and
      it <a className="signpost" href="https://www.w3.org/People/Raggett/book4/ch02.html">“remains to this day
        firmly implanted in HTML”</a>. By 1994 an author could not know what HTML was. Dan Connolly’s answer was
      not to get ahead of the browsers but to catch up with them. He collected the tags in use and
      wrote <a className="signpost" href="https://www.w3.org/People/Raggett/book4/ch02.html">“a Document
        Type Definition for HTML 2, a kind of mathematically precise description of the language”</a>, in
      SGML’s own terms, and RFC 1866, the IETF’s standard of November 1995, says what it is:
      it <a className="signpost" href="https://www.rfc-editor.org/rfc/rfc1866">“brings together,
        clarifies, and formalizes a set of features that roughly corresponds to the capabilities of HTML
        in common use prior to June 1994”</a>, named
      2.0 <a className="signpost" href="https://www.rfc-editor.org/rfc/rfc1866">“to distinguish it
        from the previous informal specifications”</a>. Netscape, formed in November 1994,
      meanwhile <a className="signpost" href="https://www.w3.org/People/Raggett/book4/ch02.html">“began inventing its
        own HTML tags as it pleased without first openly discussing them with the Web community”</a>, and when the W3C,
      the World Wide Web Consortium Berners-Lee founded in 1994, took the pen, HTML 3.2 in January
      1997 <a className="signpost" href="https://www.w3.org/People/Raggett/book4/ch02.html">“took the existing IETF HTML
        2 standard and incorporated features from HTML+ and HTML 3”</a>. From the first list to the first standard, HTML
      was written down after it was in use. On paper it was still an application of SGML.</p>
    <p className="paragraph">In 1998 the W3C stopped working on HTML. The HTML Standard’s own history records
      that <a className="signpost" href="https://html.spec.whatwg.org/multipage/introduction.html">“the W3C membership
        decided to stop evolving HTML and instead begin work on an XML-based equivalent, called XHTML”</a>, and when
      that was done, on
      XHTML2, <a className="signpost" href="https://html.spec.whatwg.org/multipage/introduction.html">“a new
        language that was not compatible with the earlier HTML and XHTML languages”</a>. For five years the standard
      and the web went different ways. XML was taken up for new things like
      RSS, <a className="signpost" href="https://html.spec.whatwg.org/multipage/introduction.html">“rather than
        as a replacement for existing deployed technologies (like HTML)”</a>, and the pages people wrote stayed
      HTML. In 2003 the W3C’s own XForms, its XML forms
      language, <a className="signpost" href="https://html.spec.whatwg.org/multipage/introduction.html">“sparked a
        renewed interest in evolving HTML itself, rather than finding replacements for it”</a>, and a draft extending
      HTML4’s forms appeared under Opera’s copyright.</p>
    <p className="paragraph">In June 2004 the browser makers brought that draft to the W3C’s workshop on web
      applications and asked for HTML back. Mozilla and Opera’s position paper warned
      of <a className="signpost" href="https://whatwg.org/position-paper">“a rising threat of single-vendor
        solutions”</a> and opened its principles
      with <a className="signpost" href="https://whatwg.org/position-paper">“Backwards compatibility, clear
        migration path”</a>. The room voted. On extending HTML and CSS the summary
      records <a className="signpost" href="https://www.w3.org/2004/04/webapps-cdf-ws/summary">“8 voted Yes. 14
        voted No.”</a>, and the
      W3C <a className="signpost" href="https://www.w3.org/2004/04/webapps-cdf-ws/summary">“does not intend
        to put any resources into”</a> it; the HTML Standard’s history says the
      proposal <a className="signpost" href="https://html.spec.whatwg.org/multipage/introduction.html">“conflicted with
        the previously chosen direction for the web’s evolution”</a>, so
      it <a className="signpost" href="https://html.spec.whatwg.org/multipage/introduction.html">“voted to continue
        developing XML-based replacements instead”</a>. Shortly after, Apple, Mozilla and Opera founded the WHATWG, a
      working group of their own, and took the draft with them. Their method was three principles, and the second is the
      habit of 1994, catching up with the browsers, stated as a
      rule: <a className="signpost" href="https://html.spec.whatwg.org/multipage/introduction.html">“specifications and
        implementations need to match even if this means changing the specification rather than the
        implementations”</a>.
      The W3C came around. It chartered a group to work with them in 2007, and that group’s design principles settle a
      conflict in one
      sentence: <a className="signpost" href="https://www.w3.org/TR/html-design-principles/">“In case of conflict,
        consider users over authors over implementors over specifiers over theoretical
        purity.”</a> The two split again in
      2011, over a finished HTML5 against a
      standard <a className="signpost" href="https://whatwg.org/faq">“continuously
        updated”</a>, and in 2019 signed
      for <a className="signpost" href="https://html.spec.whatwg.org/multipage/introduction.html">“a single version of
        HTML going forward”</a>.</p>
    <p className="paragraph">HTML5 became a Recommendation, the W3C’s word for a finished standard, on 28 October 2014,
      and the HTML Standard states the break with SGML that the browsers had made since
      Mosaic. <a className="signpost" href="https://html.spec.whatwg.org/multipage/parsing.html">“While the HTML syntax
        described in this specification bears a close resemblance to SGML and XML, it is a separate language with its
        own parsing rules”</a>,
      and <a className="signpost" href="https://html.spec.whatwg.org/multipage/parsing.html">“few (if any) web
        browsers ever implemented true SGML parsing for HTML documents”</a>. The Standard now describes the parser
      the browsers had,
      and <a className="signpost" href="https://html.spec.whatwg.org/multipage/parsing.html">“defines the
        parsing rules for HTML documents, whether they are syntactically correct or not”</a>, so what a browser
      does with broken markup stopped being a vendor’s guess. The doctype, the line at the top that tells
      the browser which rules to read the page by, collapsed to fifteen characters, &lt;!DOCTYPE html&gt;,
      kept <a className="signpost" href="https://html.spec.whatwg.org/multipage/syntax.html">“for legacy
        reasons”</a>. html.com’s summary of HTML5’s objectives puts semantic markup first, because content
      is read <a className="signpost" href="https://html.com/html5/">“in a lot of different contexts —
        desktops, laptops, tablets, mobile phones, RSS readers”</a>, so a page provides the meaning and
      lets the presentation adapt. Berners-Lee’s 1991 wish
      for <a className="signpost" href="https://www.infoq.com/news/2011/05/html5-design/">“a
        nestable &lt;SECTION&gt;..&lt;/SECTION&gt; element”</a> resurfaced as the section element,
      twenty-three years later.</p>
    <p className="paragraph">From 1991 a server sent the whole page as HTML and a browser read it. From 2010 the
      single-page application, a page that never reloads, moved the document into the program: by 2013 the server sent
      an empty body and a bundle of script, so a crawler that runs no script had nothing to read, and a reader mode or a
      screen reader had nothing until the script had run. From 2016 many sites sent the HTML first again, rendered on
      the server before the script. The Behavior story tells how.</p>
    <p className="paragraph">One rule follows from that, and the story says why it holds. HTML began as a way for
      physicists to share documents and grew into what the pages needed by taking in what authors had already done with
      it. Mosaic’s IMG tag stayed, the browsers’ tags became HTML 3.2, the browser makers’ 2004 principle made the habit
      a rule, and the 2007 principles named it, pave the cowpaths, which Jeremy Keith glosses as adopting what
      is <a className="signpost" href="https://www.infoq.com/news/2011/05/html5-design/">“widely accepted”</a> instead
      of inventing anew. What that growth produced is a language whose elements carry their meaning with them, which
      is why audio and video have elements of their own. The right element brings its behavior
      too, <a className="signpost" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA">“built-in
        keyboard accessibility, roles and states”</a> in MDN’s words, and a div brings nothing, which is why the
      Standard calls it an
      element <a className="signpost" href="https://html.spec.whatwg.org/multipage/grouping-content.html#the-div-element">“of last resort”</a>. So the rule: choose the element that means what the content is, and add the look and the behavior on top of it. The element already carries the first draft of both, and a reader’s tools read the meaning before anything else arrives: a search engine, a reader mode, a screen reader. What the rule costs is the case where no element means the thing yet. Then the plainest element that does has to serve, and the page says what is missing.</p>
  </>;
