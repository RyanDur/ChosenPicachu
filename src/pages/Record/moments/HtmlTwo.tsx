import {FC} from 'react';
import {MonthMoment} from './MonthMoment';
import {momentInBriefLook} from './momentInBriefLook';
import {moments} from '../calendar';

const raggettHtmlHistory = 'https://www.w3.org/People/Raggett/book4/ch02.html';
const rfc1866 = 'https://www.rfc-editor.org/rfc/rfc1866';

export const HtmlTwo: FC = () =>
  <MonthMoment heading={moments.headings.htmlTwo}>
    <p className={momentInBriefLook}>The first HTML standard was written after the fact. HTML 2.0, published in November
      1995, is the set of tags the browsers already used, collected and defined. Dave Raggett’s history puts the cause
      plainly: the browsers had each added their own, and the language was becoming ill-defined.</p>
    <p className="paragraph muted-ink hyphenated">By 1994 an author could not know what HTML was. Raggett, who wrote
      HTML+ and later HTML 3, records
      that <a className="signpost" href={raggettHtmlHistory}>“During 1993 and early 1994, lots of
        browsers had added their own bits to HTML; the language was becoming ill-defined”</a>. Mosaic’s IMG tag was one
      such bit: Andreessen brought it to www-talk while the others were still debating how images should go into a
      page, it shipped in Mosaic as proposed, and
      it <a className="signpost" href={raggettHtmlHistory}>“remains to this day
        firmly implanted in HTML”</a>. At the first web conference, at CERN in May 1994, Dan Connolly gave a talk
      titled <a className="signpost" href={raggettHtmlHistory}>“Interoperability: Why Everyone Wins”</a>, on why the web
      needed a proper HTML specification. Raggett notes that at least three of the people given awards that
      week later went against the idea.</p>
    <p className="paragraph muted-ink hyphenated">The answer was to write down what
      existed. <a className="signpost" href={raggettHtmlHistory}>“Dan Connolly and colleagues collected all the HTML
        tags that were widely used and collated them into a draft
        document”</a>, which <a className="signpost" href={raggettHtmlHistory}>“was then
          circulated through the Internet community for comment”</a>. Connolly took in suggestions from far and wide.
      He <a className="signpost" href={raggettHtmlHistory}>“also wrote a Document Type Definition for HTML 2, a kind of
        mathematically precise description of the language”</a>, the definition a page named in its first
      line. <a className="signpost" href={raggettHtmlHistory}>“In early 1994, an Internet Engineering Task Force working
        group was set up to deal with HTML.”</a> The IETF is the body that standardizes the internet’s
      protocols, open to any engineer on its mailing list; its documents are RFCs.</p>
    <p className="paragraph muted-ink hyphenated">The result
      is <a className="signpost" href={rfc1866}>RFC 1866</a>, dated
      November 1995, by Berners-Lee and Connolly. Its scope says what it
      is. <a className="signpost" href={rfc1866}>“Previously, informal documentation on HTML has been available from a
        number of sources on the
        Internet”</a>. This specification <a className="signpost" href={rfc1866}>“brings together,
          clarifies, and formalizes a set of features that roughly corresponds to the capabilities of HTML in common use
          prior to June 1994”</a>, seventeen months before its date. It names itself HTML
      2.0 <a className="signpost" href={rfc1866}>“to distinguish it from the previous informal specifications”</a>,
      and says what it leaves out: <a className="signpost" href={rfc1866}>“A number of new features to HTML are
        being proposed and experimented in the Internet community.”</a> Forms, the one thing a page could do
      besides link, came in as a level: <a className="signpost" href={rfc1866}>“Form processing is a level 2
        feature”</a>, and a browser without them was <a className="signpost" href={rfc1866}>“minimally
          conforming”</a>.</p>
    <p className="paragraph muted-ink hyphenated">The browsers kept adding what the document did not have. Netscape,
      formed in November
      1994, <a className="signpost" href={raggettHtmlHistory}>“began inventing its own HTML tags as it pleased
        without first openly discussing them with the Web community”</a>;
      it <a className="signpost" href={raggettHtmlHistory}>“rarely made an appearance at the big International WWW
        conferences, but it seemed to be driving the HTML
        standard”</a>. During 1995 came FONT FACE and the BGCOLOR attribute of
      BODY, <a className="signpost" href={raggettHtmlHistory}>“which control stylistic aspects of a
        document”</a>, over the
      protest of the academic engineering community: <a className="signpost" href={raggettHtmlHistory}>“You’re not
        supposed to be able to do things like that in HTML”</a>. In September came a proposal for
      frames, <a className="signpost" href={raggettHtmlHistory}>“implemented on Netscape’s Navigator browser before
        anyone really had time to comment on it”</a>. In December 1995 the IETF group was dismantled
      because it <a className="signpost" href={raggettHtmlHistory}>“was having difficulties coming to consensus
        swiftly enough”</a>. Netscape’s defense, which Raggett records under July 1996, was that
      vendors had to innovate ahead of the standard, and that if users liked a
      feature <a className="signpost" href={raggettHtmlHistory}>“the market would drive it to become a de
        facto standard”</a>, the sequence he says the W3C was trying to avoid. The W3C took the
      pen: HTML 3.2, January 1997, <a className="signpost" href={raggettHtmlHistory}>“took the existing
        IETF HTML 2 standard and incorporated features from HTML+ and HTML 3”</a>.
      Standardizing what the browsers already did became HTML’s habit, and in 2007 its
      stated principle.</p>
  </MonthMoment>;
