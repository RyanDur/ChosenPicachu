import {FC, PropsWithChildren} from 'react';
import {Paths} from '@navigation';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {CarriedLink} from '@navigation/carriedLink';
import './RecordFooter.css';

export const RecordFooter: FC<PropsWithChildren> = ({children}) =>
  <footer className="record-footer">
    <p className="sub-title">
      The Record ends here, and the practice begins. Each feature on this site starts from what someone needs. The clues
      in that need point at an element the platform already has. The design is built around that element and cut into
      thin slices, each something a reader can use, and the feature grows one slice at a time. How each concern is
      organized, and why, is on <CarriedLink className="signpost"
        to={Paths.practice}>the Practice page</CarriedLink>, one tab for each.
    </p>
    <p className="sub-title">
      <CarriedLink className="signpost" to={Paths.demos}>The Demos</CarriedLink> run from simple to
      expert, <CarriedLink className="signpost"
        to={demoTab.address(Tabs.accordions)}>the accordions</CarriedLink> first.
      A reader new to HTML, CSS and JavaScript starts there; a reader who came with a bug goes to its tab. Every tab
      opens by saying what the thing is, the bug most of us have met with it, and the page’s view, before anything is
      built. The first tabs compare the trick used before the platform could do the job with what it does now; the later
      ones show what the platform does with no library for the job, and the tables are built twice, in plain HTML, CSS
      and JavaScript and again in React, so the line between the platform and a framework stays visible.
      Every claim comes with a working example beside it, so a reader can check it with a keyboard or a screen reader
      instead of taking the page’s word for it. The detail on every tab waits in a fold below the point, and the code
      shown is the site’s own, linked to its source. Each demo asks the question the Record answers: where the job
      belongs.
    </p>
    {children}
  </footer>;
