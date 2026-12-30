import {FC} from 'react';
import {Paths} from '@navigation';
import {CarriedLink} from '@navigation/carriedLink';

type PageIntroduction = {heading: string; synopsis: string; invitation: string; to: Paths};

const pageIntroductions: PageIntroduction[] = [{
  heading: 'The Record',
  synopsis: 'How each language came to its job, in three stories; then every moment in order, the three read ' +
    'together, and the pattern they follow, which HTML’s own design principles wrote down in 2007.',
  invitation: 'Read the Record',
  to: Paths.record
}, {
  heading: 'Practice',
  synopsis: 'How I organize each language in this site’s own code, with a tab for each, and the test that tells ' +
    'me a rule holds.',
  invitation: 'Read the Practice',
  to: Paths.practice
}, {
  heading: 'The Demos',
  synopsis: 'That practice at work on features built from this site’s code and explained beside it, from an ' +
    'accordion to a live table, simple to expert.',
  invitation: 'Open the Demos',
  to: Paths.demos
}];

export const PageIntroductions: FC = () =>
  <ul className="page-introductions muted-rule-above">
    {pageIntroductions.map(({heading, synopsis, invitation, to}) => <li key={heading} className="page-introduction">
      <h2 className="sub-title bold">{heading}</h2>
      <p className="paragraph muted-ink">{synopsis}</p>
      <CarriedLink className="way-on signpost bold reachable" to={to}>{invitation}</CarriedLink>
    </li>)}
  </ul>;
