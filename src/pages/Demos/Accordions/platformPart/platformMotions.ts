import {carve, Line, lines} from '@components/samples';
import {FoldMotion} from '../../readerSettings';
import accordionsCss from '../Accordions.css?sample';
import timingCss from '../../../../styles/timing.css?sample';

type PlatformMotion = {readonly namesItsTime: boolean; readonly words: string; readonly rules: Line[]};

const duration: Line[] = [...carve.between(timingCss, '--fold-duration:', '--fold-duration:'), lines.blank];

const hiddenPart: Line[] = [
  ...carve.unit(accordionsCss, '&::details-content {'), lines.blank,
  ...carve.unit(accordionsCss, '&[open]::details-content {')
];

const slide: Line[] = [lines.blank, ...carve.unit(accordionsCss, ':is(.reveal, .drawer) &::details-content {')];

export const platformMotions: Record<FoldMotion, PlatformMotion> = {
  reveal: {
    namesItsTime: true,
    words: ' With reveal, the row moves over 300 milliseconds with ease-in-out, a timing that starts slowly, speeds up and slows to a stop, and the text shows from its top down. Align-items: start, in the sample, keeps the text at the top of its row while the row shrinks. Without it, Safari snaps a closing fold shut instead of sliding it. Content-visibility hides the closed content, and it has no values between on and off. Allow-discrete lets a property like that switch at the end of a close and at the start of an open. That keeps the text visible for the whole slide.',
    rules: [
      ...duration, ...hiddenPart, ...slide, lines.blank,
      ...carve.unit(accordionsCss, '.reveal &::details-content {')
    ]
  },
  drawer: {
    namesItsTime: true,
    words: ' With the drawer, the row moves on the same 300 milliseconds and sets the text at its bottom, so the text’s bottom edge stays on the fold’s edge as it slides down from under the bar. Content-visibility hides the closed content and has no values between on and off; allow-discrete lets it switch at the end of a close and at the start of an open, which keeps the text visible for the whole slide.',
    rules: [
      ...duration, ...hiddenPart, ...slide, lines.blank,
      ...carve.unit(accordionsCss, '.drawer &::details-content {')
    ]
  },
  static: {
    namesItsTime: false,
    words: ' With static, the part a details hides has no transition, so the fold opens at once, in every browser.',
    rules: hiddenPart
  }
};
