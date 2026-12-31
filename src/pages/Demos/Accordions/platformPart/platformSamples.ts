import {carve, Line, lines} from '@components/samples';
import {FoldType} from '../../readerSettings';
import exclusiveToggleAccordionSource from '../PlatformExhibit/ExclusiveToggleAccordion.tsx?sample';
import inclusiveToggleAccordionSource from '../PlatformExhibit/InclusiveToggleAccordion.tsx?sample';
import accordionsCss from '../Accordions.css?sample';
import surfaceCss from '../../../../styles/surface.css?sample';

const folds: Record<FoldType, Line[]> = {
  inclusive: carve.between(inclusiveToggleAccordionSource, '<details className="fold">', '</details>'),
  exclusive: carve.between(exclusiveToggleAccordionSource, '<details className="fold" name=', '</details>')
};

const bar: Line[] = [
  ...carve.unit(accordionsCss, '.info-label {\n      display: flex;\n      padding'), lines.blank,
  ...carve.unit(surfaceCss, '.inverse-filled {'), lines.blank,
  ...carve.unit(surfaceCss, '.attentive:where(:not(:disabled)) {'), lines.blank,
  ...carve.unit(surfaceCss, '.attentive:where(:not(:disabled, [aria-disabled="true"])) {'), lines.blank,
  ...carve.unit(surfaceCss, '.field-outlined {')
];

const openArrow: Line[] = carve.unit(accordionsCss, '&[open] > .info-label::after {');

const textBox: Line[] = [
  ...carve.unit(accordionsCss, '.info {\n      min-block-size: 0;'), lines.blank,
  ...carve.unit(accordionsCss, '.fold-text {')
];

export const platformSamples = {folds, bar, openArrow, textBox};
