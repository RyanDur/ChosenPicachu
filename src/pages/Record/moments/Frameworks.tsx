import {FC} from 'react';
import {YearMoment} from './YearMoment';
import {momentInBriefLook} from './momentInBriefLook';
import {FullerStory} from './FullerStory';
import {moments} from '../calendar';

const whyAngularJs = 'https://angularjs.org/';
const angularJsChangelog = 'https://github.com/angular/angular.js/blob/master/CHANGELOG.md';
const angularJs = 'https://en.wikipedia.org/wiki/AngularJS';
const reactLibrary = 'https://en.wikipedia.org/wiki/React_(software)';
const vueFramework = 'https://en.wikipedia.org/wiki/Vue.js';
const angularFramework = 'https://en.wikipedia.org/wiki/Angular_(web_framework)';

export const Frameworks: FC = () =>
  <YearMoment heading={moments.headings.frameworks}>
    <p className={momentInBriefLook}>After Ajax and jQuery the page was an application, and an application needs a
      shape. AngularJS, released in October 2010 and maintained by Google, bound the model and the view to each other in
      both directions. React, Vue and Angular followed, each with a different answer to the same need.</p>
    <FullerStory>
      <p className="paragraph muted-ink hyphenated">AngularJS states the need on its own
        page: <a className="signpost" href={whyAngularJs}>“HTML is great for declaring static documents, but it falters
          when we try to use it for declaring dynamic views in web-applications.”</a> Other frameworks, it
        says, <a className="signpost" href={whyAngularJs}>“deal with HTML’s shortcomings by either abstracting away
          HTML, CSS, and/or JavaScript or by providing an imperative way for manipulating the DOM”</a>,
        and <a className="signpost" href={whyAngularJs}>“Neither of these address the root problem that HTML was
          not designed for dynamic views.”</a> Its answer was
        to <a className="signpost" href={whyAngularJs}>“extend HTML vocabulary for your application”</a>.</p>
      <p className="paragraph muted-ink hyphenated"><a className="signpost" href={angularJs}>“AngularJS was originally
        developed in 2009 by Miško Hevery”</a> at <a className="signpost" href={angularJs}>Brat Tech LLC</a>, as the
        software behind an online JSON storage service at GetAngular.com, before its
        makers <a className="signpost" href={angularJs}>“decided to abandon the business idea and release Angular as an
          open-source library”</a>. Its changelog dates the first tagged release, 0.9.0,
        to <a className="signpost" href={angularJsChangelog}>20 October 2010</a>, and 1.0
        to <a className="signpost" href={angularJsChangelog}>13 June 2012</a>; it
        was <a className="signpost" href={angularJs}>“maintained mainly by Google”</a>. It is
        a <a className="signpost" href={angularJs}>“JavaScript-based web framework for developing single-page
          applications”</a>. A framework is a program that owns the page’s structure and calls your code, the
        reverse of a library, which your code calls. A single-page application is a page that never
        reloads; the script rewrites it. AngularJS’s idea
        was <a className="signpost" href={angularJs}>“two-way data-binding that allowed for the automatic
          synchronization of models and views”</a>. Its own page puts it
        plainly: <a className="signpost" href={whyAngularJs}>“an automatic way of updating the view
          whenever the model changes, as well as updating the model whenever the view changes”</a>.
        Change the data and the page changes; change the page and the data changes.</p>
      <p className="paragraph muted-ink hyphenated">The answers multiplied. React ran inside Facebook
        first, <a className="signpost" href={reactLibrary}>“first deployed on Facebook’s News Feed in 2011”</a>, and was
        open-sourced at <a className="signpost" href={reactLibrary}>“JSConf US, in May 2013”</a>; it is the 2013 moment.
        Vue, <a className="signpost" href={vueFramework}>“first publicly announced the following February, in
          2014”</a>, began
        as a reaction to AngularJS; Evan
        You: <a className="signpost" href={vueFramework}>“what if I could just extract the
          part that I really liked about Angular and build something really lightweight”</a>.
        Angular, <a className="signpost" href={angularFramework}>“a complete rewrite from the same team that built
          AngularJS”</a>, shipped its 2.0 release on <a className="signpost" href={angularFramework}>14 September
            2016</a>, and AngularJS’s own page now says <a className="signpost" href={whyAngularJs}>“AngularJS
              support has officially ended as of January 2022”</a>.</p>
      <p className="paragraph muted-ink hyphenated">Each framework moved more of the page into script, with structure,
        style and behavior composed in one place and rendered by the program. The 2013 moment names that need and counts
        its cost; the 2016 moment is the way back.</p>
    </FullerStory>
  </YearMoment>;
