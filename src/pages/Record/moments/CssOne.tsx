import {FC} from 'react';
import {MonthMoment} from './MonthMoment';
import {momentInBriefLook} from './momentInBriefLook';
import {moments} from '../calendar';

const cssSaga = 'https://www.w3.org/Style/LieBos2e/history/Overview.html';
const css1 = 'https://www.w3.org/TR/REC-CSS1-961217';

export const CssOne: FC = () =>
  <MonthMoment heading={moments.headings.cssOne}>
    <p className={momentInBriefLook}>Two years after Lie’s draft, CSS level 1 became a W3C Recommendation on 17 December
      1996. The first browser to support it had shipped in August with most of the text properties and little of the box
      model. The standard was ahead of every browser, and would stay ahead for years.</p>
    <p className="paragraph muted-ink hyphenated">Between the draft and the standard lay two years of argument. At the
      third web conference, at Darmstadt in April 1995, Lie and Bos <a className="signpost" href={cssSaga}>met in
        person</a> for the first time and each showed an implementation, Bos’s Argo and Dave Raggett’s Arena, and the
      technical presentations <a className="signpost" href={cssSaga}>“ended up in political discussions about the
        author-reader balance”</a>. The author side argued for the last word, down to warning labels with legal
      requirements on their printing; Lie and Bos were on the other side, for the
      user, <a className="signpost" href={cssSaga}>“whose eyes and ears ultimately have to decode the
        presentation”</a>. The www-style list opened in May 1995 and held more than 4,000 messages three years
      later. The W3C became operational that year, and its staff working on style sheets, the two authors,
      sat at its European site in Sophia-Antipolis. The consortium’s style-sheet workshop went to
      Paris, <a className="signpost" href={cssSaga}>“which is better served by international flights”</a>.
      Thomas Reardon of Microsoft pledged CSS support in Internet Explorer there, and Lie and Bos call the
      workshop <a className="signpost" href={cssSaga}>“a milestone in ensuring style sheets their rightful
        place on the Web”</a>. At the end of 1995 the W3C set up the HTML Editorial Review Board to ratify
      specifications, Lou Montulli of Netscape among its members, and took CSS as a work item. With
      Microsoft adding CSS, Netscape had to be brought on board or the browsers would diverge. The
      battles were <a className="signpost" href={cssSaga}>“long and hard”</a>, and CSS1 became a
      Recommendation in December 1996 with the draft’s percentages gone; specificity, the rule that
      the more specific selector wins, decides a conflict instead.</p>
    <p className="paragraph muted-ink hyphenated">The Recommendation is a short document. Its abstract says what the
      language is for in two sentences. <a className="signpost" href={css1}>“This document specifies level 1
        of the Cascading Style Sheet mechanism (CSS1)”</a>, and <a className="signpost" href={css1}>“One of
          the fundamental features of CSS is that style sheets cascade”</a>, so
      that <a className="signpost" href={css1}>“authors can attach a preferred style sheet, while the
        reader may have a personal style sheet”</a>. The author-and-reader settlement of 1994 is the first thing
      the standard states. A Recommendation is W3C’s final status for a specification, the point at which it
      asks the browsers to implement it.</p>
    <p className="paragraph muted-ink hyphenated">The browsers were partly there already. Lie and Bos record
      that <a className="signpost" href={cssSaga}>“The first commercial browser to support CSS was Microsoft’s Internet
        Explorer 3 which was released in August 1996”</a>, four months before the Recommendation, with most of the
      color, background, font and text properties and little of the box model. The changes the Editorial Review
      Board made after it shipped were ones its developers <a className="signpost" href={cssSaga}>“could not
        foresee”</a>. <a className="signpost" href={cssSaga}>“The next browser to announce support was Netscape’s
          Navigator, version 4.0”</a>, and what that implementation was is the first 1996 moment’s story.</p>
    <p className="paragraph muted-ink hyphenated">So the standard fixed the language and not the rendering. The same
      style sheet produced different pages, and the next decade of CSS is the browsers catching up with a document that
      was finished in 1996. In February 1997 CSS got its own working group, chaired by Chris Lilley, recruited to the
      W3C from the University of Manchester. CSS level 2 followed as a Recommendation in May 1998, and the catching-up
      is the 1998 moment.</p>
  </MonthMoment>;
