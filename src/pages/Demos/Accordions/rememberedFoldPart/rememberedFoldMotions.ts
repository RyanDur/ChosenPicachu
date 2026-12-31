import {carve, Line, lines} from '@components/samples';
import {FoldMotion} from '../../readerSettings';
import accordionsCss from '../Accordions.css?sample';
import handBuiltFoldMotionCss from '../HandBuiltFoldMotion.css?sample';
import timingCss from '../../../../styles/timing.css?sample';

type MotionPassage = {readonly words: string; readonly rules: Line[]};

type ArrowPassage = MotionPassage & {readonly namesItsTime: boolean};

type RememberedFoldMotion = {
  readonly arrow: ArrowPassage;
  readonly panel: MotionPassage;
  readonly section: MotionPassage;
  readonly hiding: MotionPassage;
};

const arrowTurns: ArrowPassage = {
  namesItsTime: true,
  words: ' With reveal and the drawer, a transition sits on every bar, not on one state, so opening and closing both turn the arrow over 500 milliseconds with ease, a timing that starts slowly, speeds up, and slows again at the end.',
  rules: [
    lines.blank,
    ...carve.between(timingCss, '--accordion-arrow-turn-duration:', '--accordion-arrow-turn-duration:'), lines.blank,
    ...lines.fromExhibit(carve.unit(accordionsCss, ':is(.reveal, .drawer) &:not(.close) .info-toggle ~ .info-label::after {'))
  ]
};

const slide: Line[] = lines.fromExhibit(carve.unit(handBuiltFoldMotionCss, '& .info {\n      transition: height'));

export const rememberedFoldMotions: Record<FoldMotion, RememberedFoldMotion> = {
  reveal: {
    arrow: arrowTurns,
    panel: {
      words: ' With reveal, the panel’s height moves over 300 milliseconds with ease-in-out, which starts slowly, speeds up and slows to a stop, opening and closing.',
      rules: [lines.blank, ...slide]
    },
    section: {
      words: ' With reveal, the section sits at the panel’s top, so the text is uncovered from its first line down.',
      rules: []
    },
    hiding: {
      words: ' With reveal, visibility moves on the same 300 milliseconds and changes at the visible end, so a closing panel keeps its text until it is shut.',
      rules: slide
    }
  },
  drawer: {
    arrow: arrowTurns,
    panel: {
      words: ' With the drawer, the height moves over 300 milliseconds with ease-in-out, which starts slowly, speeds up and slows to a stop, and the text slides down from under the bar.',
      rules: [lines.blank, ...slide]
    },
    section: {
      words: ' With the drawer, the panel lays the section out as a column set at its end, so the section’s bottom stays on the fold’s edge.',
      rules: [
        lines.blank, ...lines.fromExhibit(carve.unit(accordionsCss, '.drawer & .info {')), lines.blank,
        ...lines.fromExhibit(carve.unit(accordionsCss, '.drawer & .info-text {'))
      ]
    },
    hiding: {
      words: ' With the drawer, visibility moves on the same 300 milliseconds and changes at the visible end, so a closing panel keeps its text until it is shut.',
      rules: slide
    }
  },
  static: {
    arrow: {
      namesItsTime: false,
      words: ' With static the turn has no transition, so the corner turns at once.',
      rules: []
    },
    panel: {
      words: ' With static, nothing moves: the panel is at its full height or at 0, at once.',
      rules: []
    },
    section: {
      words: '',
      rules: []
    },
    hiding: {
      words: '',
      rules: []
    }
  }
};
