import {FC} from 'react';
import {YearMoment} from './YearMoment';
import {momentInBriefLook} from './momentInBriefLook';
import {FullerStory} from './FullerStory';
import {PeriodSample} from './PeriodSample';
import {moments} from '../calendar';

const cssSaga = 'https://www.w3.org/Style/LieBos2e/history/Overview.html';
const lieProposal = 'https://www.w3.org/People/howcome/p/cascade.html';
const sorryYoureScrewed = 'http://1997.webhistory.org/www.lists/www-talk.1994q1/0648.html';
const lieThesis = 'https://www.wiumlie.no/2006/phd/#ch-postweb';
const w3cHistory = 'https://www.w3.org/History.html';

export const PresentationLeavesHome: FC = () =>
  <YearMoment heading={moments.headings.presentationLeavesHome}>
    <p className={momentInBriefLook}>Håkon Wium
      Lie <a className="signpost" href={lieProposal}>drafted Cascading HTML Style Sheets</a> in October
      1994, encouraged by Dave Raggett, who had realized HTML
      should <a className="signpost" href={cssSaga}>never become a
        page-description language</a>. The draft gave the author and the reader the same notation and a share of
      influence each. At the “Mosaic and the Web” conference in Chicago, some argued style needed a full programming
      language; CSS went the other way, a simple declarative format on purpose.</p>
    <FullerStory>
      <p className="paragraph muted-ink hyphenated">Style sheets were older than CSS. Berners-Lee’s NeXT browser took
        its look from a simple style sheet, but he did not publish the
        syntax, <a className="signpost" href={cssSaga}>“considering it a matter for each browser to decide how to best
          display pages to its users”</a>. Pei Wei’s Viola had a style language in 1992, the Harmony browser had one in
        1993, and Robert Raisch of O’Reilly had written a proposal in June 1993. NCSA Mosaic, the browser that made
        the web popular, went the other way; Lie and Bos call
        it <a className="signpost" href={cssSaga}>“a backwards step
          as it only allowed its users to change certain colors and fonts”</a>. Authors new to the web asked first how
        to change fonts and colors, and HTML did not let them.</p>
      <p className="paragraph muted-ink hyphenated">One thread on the www-talk list in February 1994 shows the need as
        it was felt. Paul Wain of Brunel University had generated menus nested four deep; Lynx drew them as he expected,
        Mosaic put a blank line in, and he asked whether that was a bug in Mosaic and, if not, how he would go about it.
        Marc Andreessen, one of Mosaic’s programmers, answered that it
        was <a className="signpost" href={sorryYoureScrewed}>“a
          rendering choice made by the
          browser”</a>, mocked <a className="signpost" href={sorryYoureScrewed}>“the ‘ha ha, you can’t
            control what your documents look like in HTML’ philosophy”</a>, and told
        him: <a className="signpost" href={sorryYoureScrewed}>“What can you do about it? Probably
          nothing.”</a> Then came the
        line Lie and Bos quote for the tension between authors and implementors. It is about
        the <a className="signpost" href={sorryYoureScrewed}>“hordes (literally) of
          people”</a> who wanted to control what
        their documents looked
        like <a className="signpost" href={sorryYoureScrewed}>“in ways that would be trivial in TeX,
          Microsoft Word, and every other common text processing
          environment”</a>: <a className="signpost" href={sorryYoureScrewed}>“Sorry, you’re screwed.”</a></p>
      <p className="paragraph muted-ink hyphenated">Lie published the draft on 10 October 1994. Dave Raggett, the main
        architect of HTML 3.0, had encouraged him to get it out before the “Mosaic and the Web” conference in Chicago.
        Raggett <a className="signpost" href={cssSaga}>“had realized that HTML would and should never turn into a page
          description language and that a more purpose-built mechanism was needed to satisfy requirements from
          authors”</a>. The draft calls itself version 0.92
        and <a className="signpost" href={lieProposal}>“incomplete as a
          basis for
          implementation”</a>; its stated purpose was <a className="signpost" href={lieProposal}>“to establish
            guiding principles and propose a level of functionality for HTML style sheets”</a>. Three days later
        Andreessen announced on www-talk the first beta of Mozilla, which became Netscape Navigator, and its
        answer to the same authors was new tags, center among them, <a className="signpost" href={cssSaga}>“and more
          tags were to follow shortly”</a>.</p>
      <p className="paragraph muted-ink hyphenated">The draft names both parties and promises each something:
        readers <a className="signpost" href={lieProposal}>“a richer visual (or auditory and tactile) environment while
          they retain control if
          necessary”</a>, authors and publishers <a className="signpost" href={lieProposal}>“stylistic
            influence without resorting to page description languages”</a>. It says who wins a
        conflict: <a className="signpost" href={lieProposal}>“if conflicts arise the user should have the last word,
          but one should also allow the author to attach style hints.”</a></p>
      <p className="paragraph muted-ink hyphenated">The first cascade settled conflicts by arithmetic. Each statement
        asked for a percentage of influence. The user’s style sheet came first and could claim all of it or, more
        likely, hand most of it on to the style sheets the document linked; where two style sheets set the same
        property, the browser took a weighted average:</p>
      <PeriodSample name="Lie’s 1994 draft: a heading’s size with its influence">{'h1.font.size = 24pt 100%\nh2.font.size = 20pt 40%'}</PeriodSample>
      <p className="paragraph muted-ink hyphenated">Forty percent left sixty for style sheets later in the cascade. Lie
        named the open problem himself: for a discrete value like a font
        family, <a className="signpost" href={lieProposal}>“it may not be obvious how to mix 40% helvetica and 60%
          times”</a>. His own example style sheet carries the
        comment <a className="signpost" href={lieProposal}>“# first,
          redefine influence to dictatorship”</a>.</p>
      <p className="paragraph muted-ink hyphenated">The draft draws the settlement as a control,
        a <a className="signpost" href={cssSaga}>“fictitious screen shot”</a>, in ASCII, of sliders between user and
        author:</p>
      <PeriodSample name="Lie’s 1994 draft: sliders between user and author">{'        User            Author\n Font   o-----x--------------o 64%\n Color  o-x------------------o 90%\n Margin o-------------x------o 37%\n Volume o---------x----------o 50%'}</PeriodSample>
      <p className="paragraph muted-ink hyphenated">Whole style sheets could carry weights against each other, so a
        style sheet that set nothing of its own could take 30 percent of one newspaper’s look and 70 of another’s:</p>
      <PeriodSample name="Lie’s 1994 draft: two style sheets weighed against each other">{'http://NYT.com/style 30%\nhttp://LeMonde.com/style 70%'}</PeriodSample>
      <p className="paragraph muted-ink hyphenated">A property could be computed from another, which CSS would not offer
        until calc():</p>
      <PeriodSample name="Lie’s 1994 draft: a property computed from another">{'h1.font.size = font.size * 3\nspace.first = space.left + 0.5cm'}</PeriodSample>
      <p className="paragraph muted-ink hyphenated">Statements could read the world outside the document: a page could
        yellow with age like paper, a tall display could pick a different newspaper’s style sheet, and a headline could
        grow when an agent judged the story relevant to the reader. That last idea Lie brought from his work on
        personalized newspapers at the MIT Media Laboratory:</p>
      <PeriodSample name="Lie’s 1994 draft: rules that read the world outside the document">{'AGE > 3d ? background.color = pale_yellow : background.color = white\nDISPLAY_HEIGHT > 30cm ? http://NYT.com/style : http://LeMonde.fr/style\nRELEVANCE > 80 ? h1.font.size *= 1.5'}</PeriodSample>
      <p className="paragraph muted-ink hyphenated">The conditionals did not survive. A media query tests the display
        the same way today.</p>
      <p className="paragraph muted-ink hyphenated">The screen was only <a className="signpost" href={lieProposal}>“the
        primary presentation target”</a>; HTML could serve <a className="signpost" href={lieProposal}>“paper, speech and
          braille”</a>, and the draft styles speech with volume in decibels:</p>
      <PeriodSample name="Lie’s 1994 draft: weights for speech">{'speech.*.weight = 35db\nspeech.em.weight = 40db'}</PeriodSample>
      <p className="paragraph muted-ink hyphenated">CSS2’s aural style sheets followed in 1998.</p>
      <p className="paragraph muted-ink hyphenated">Bert Bos answered the draft. He was building Argo, a browser for
        scholars in the humanities, with a style language general enough to apply to other markup languages than HTML,
        and the two joined forces; that generality became a goal of CSS, and “HTML” came out of the title. There were
        other proposals, Wei’s, Raisch’s and DSSSL, the ISO language for printing SGML. Lie and Bos name the one thing
        that set theirs apart. On the web the look of a document could not be designed by the author or the reader
        alone, so their wishes, and the capabilities of the device and the browser, had to
        be <a className="signpost" href={cssSaga}>“combined, or ‘cascaded,’ in some way”</a>.</p>
      <p className="paragraph muted-ink hyphenated">Lie presented the draft at the Chicago conference’s Developer’s Day.
        Lie and Bos write that a balance between author and user preferences <a className="signpost" href={cssSaga}>“was
          novel”</a>, and that some found
        CSS <a className="signpost" href={cssSaga}>“too simple for the task it was designed
          for”</a> and argued
        that <a className="signpost" href={cssSaga}>“the power of a full programming language was
          needed”</a>. The draft had already answered: a style sheet lacks compound statements, variables and
        and/or, and its statements are <a className="signpost" href={lieProposal}>“declarations of constraints”</a>. Lie
        counted the field later, in his thesis. Between 1993 and
        1996 <a className="signpost" href={lieThesis}>“nine different style sheet languages were proposed for the
          web”</a>, eight of them in web forums, mainly on www-talk, and one in an academic paper, PSL96, which
        had the functions and conditional statements CSS had
        refused. <a className="signpost" href={lieThesis}>“With the exception of PSL96, all proposals were
          either quite simple from the outset, or simplified subsets of style sheet languages developed
          before the web”</a>, and two of the nine, his and
        Bos’s, <a className="signpost" href={lieThesis}>“formed the basis for CSS”</a>.</p>
      <p className="paragraph muted-ink hyphenated">The same year Berners-Lee founded the World Wide Web Consortium at
        MIT’s Laboratory for Computer Science, a body whose members, governments, businesses, universities and
        individuals, write the recommendations that keep the browsers
        converging. <a className="signpost" href={w3cHistory}>W3C’s history lists</a> the MIT and CERN agreement in July
        1994, the founding on 1 October, and the first consortium meeting at MIT on 14 December. The same month, with
        the Large Hadron Collider to build, <a className="signpost" href={w3cHistory}>“CERN thus decides not to continue
          WWW development”</a>, and the work passed to INRIA and the consortium. Presentation got its own language the
        same year the web got its own standards body, the W3C.</p>
    </FullerStory>
  </YearMoment>;
