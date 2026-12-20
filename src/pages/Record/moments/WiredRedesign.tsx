import {FC} from 'react';
import {YearMoment} from './YearMoment';
import {momentInBriefLook} from './momentInBriefLook';
import {FullerStory} from './FullerStory';
import {moments} from '../calendar';

const wiredWithStandards = 'https://meyerweb.com/eric/thoughts/2002/10/11/wired-with-standards/';
const bowmanInterview = 'https://web.archive.org/web/2003/http://devedge.netscape.com/viewsource/2002/wired-interview/';
const wiredTenYearsLater = 'https://stopdesign.com/archive/2012/10/11/ten-years-later.html';
const cssLookBack = 'https://thehistoryoftheweb.com/look-back-history-css/';

export const WiredRedesign: FC = () =>
  <YearMoment heading={moments.headings.wiredRedesign}>
    <p className={momentInBriefLook}>On 11 October 2002 Wired News relaunched on XHTML and CSS with no tables for
      layout. Douglas Bowman designed it. A large daily publisher had bet its pages on the standards, and the bet held.
      Seven months later the Zen Garden made the same point as art.</p>
    <FullerStory>
      <p className="paragraph muted-ink hyphenated">Eric Meyer wrote it up the day it launched: Wired
        News <a className="signpost" href={wiredWithStandards}>“has redesigned their site, and not just the front end,
          either”</a>, and
        did
        it <a className="signpost" href={wiredWithStandards}>“using no tables to lay out the page, but instead applying
          CSS to
          XHTML”</a>. XHTML is HTML written to XML’s stricter rules, the form the standards bodies favored at the time.
        Meyer’s interview with Bowman, whom his post
        called <a className="signpost" href={wiredWithStandards}>“the point man on
          the Wired redesign”</a>, for Netscape’s developer site, published the same day, gives the scale: a site
        that <a className="signpost" href={bowmanInterview}>“draws between 20 and 25 million page views every
          month”</a>, rebuilt on <a className="signpost" href={bowmanInterview}>“validating XHTML for its structure
            and a small collection of CSS files for its layout”</a>. Meyer also noted the flies in the ointment,
        pages that <a className="signpost" href={wiredWithStandards}>“don’t always validate”</a> because of third-party
        advertisement code and seven years of old pages, and that the Web Standards
        Project <a className="signpost" href={wiredWithStandards}>“calls this a gutsy move”</a>.</p>
      <p className="paragraph muted-ink hyphenated">Layout had belonged to tables since the browser wars, because tables
        rendered the same everywhere and CSS did not. Bowman had been one of their
        masters, <a className="signpost" href={bowmanInterview}>“nesting them in intricate ways to produce any layout or
          effect that could be
          imagined”</a>; one Lycos project had <a className="signpost" href={bowmanInterview}>“nested tables 10
            levels
            deep”</a>. Wired’s old pages carried <a className="signpost" href={bowmanInterview}>“redundant &lt;font&gt;
              tags inside every cell”</a>, enough, he thought, to double the file size. He set out to keep one master
        table for the columns, then found glish.com and bluerobot.com,
        which <a className="signpost" href={bowmanInterview}>“presented and documented viable means of producing
          multi-column layouts without a single table”</a>, and took the last table out. The HTML of a typical
        page went from 32 KB to 19 KB, while its images grew from 8 to 13. He chose positioned columns over
        floats so the main column could come first in the markup for browsers that got the un-styled page, and
        took the cost: a footer that could not sit under the longest column, and columns that overlap in a
        narrow window.</p>
      <p className="paragraph muted-ink hyphenated">Bowman counted what the separation
        bought. <a className="signpost" href={bowmanInterview}>“A few changes to the CSS can completely alter the
          presentation of thousands of
          pages.”</a> A developer rearranged a module in five minutes when he thought it would take him
        an hour or two. A print style sheet set a story in one column. The site
        was <a className="signpost" href={bowmanInterview}>“dramatically more accessible, without much concentrated
          effort at making it
          so”</a>. What it cost was counted too. The ad server needed iframes, so the pages were XHTML
        Transitional rather than Strict. Years of stories had gone into the database without closing paragraph
        tags, and the chief engineer wrote code to find them. The traffic reports
        said <a className="signpost" href={bowmanInterview}>“as much as 14% of our users”</a> would get the un-styled
        page. Bowman wrote ten years later that halfway through the redesign he had started plotting how Wired
        could support the standards <a className="signpost" href={wiredTenYearsLater}>“not just by publishing stories
          about it, but by adopting it outright”</a>, and told Zeldman and Meyer. The relaunch, he
        wrote, <a className="signpost" href={wiredTenYearsLater}>“marked the first time a large, well-known,
          daily-content publisher had dropped tables for layout”</a>,
        and <a className="signpost" href={wiredTenYearsLater}>“Not long after Wired took that leap, many
          other large, well-known sites and companies began following suit.”</a> Meyer’s verdict at the
        time: <a className="signpost" href={wiredWithStandards}>“the site is a stunning example of how standards
          can be made to work today”</a>.</p>
      <p className="paragraph muted-ink hyphenated">Wired showed a business could ship on
        CSS; <a className="signpost" href={cssLookBack}>ESPN followed a few months later</a>, and the Zen Garden, in May
        2003, showed what the separation was for.</p>
    </FullerStory>
  </YearMoment>;
