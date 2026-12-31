import {carve, Line, lines} from '@components/samples';
import {FoldType} from '../../readerSettings';
import exclusiveAccordionSource from './ExclusiveAccordion.tsx?sample';
import inclusiveAccordionSource from './InclusiveAccordion.tsx?sample';
import accordionsCss from '../Accordions.css?sample';
import placementCss from '../../../../styles/placement.css?sample';
import surfaceCss from '../../../../styles/surface.css?sample';

const foldOf = (input: 'checkbox' | 'radio', typed: string): Line[] => [
  lines.plain('<li class="fold">'),
  lines.plain(`  <input id="fold-0-${input}" class="info-toggle off-screen" ${typed}>`),
  lines.plain(`  <label id="fold-0-${input}-label" class="info-label" for="fold-0-${input}">…</label>`),
  lines.plain('  <div class="info">'),
  lines.plain(`    <section class="info-text" aria-labelledby="fold-0-${input}-label">`),
  lines.plain('      <p class="info-paragraph">…</p>'),
  lines.plain('    </section>'),
  lines.plain('  </div>'),
  lines.plain('</li>')
];

const markup: Record<FoldType, Line[]> = {
  inclusive: foldOf('checkbox', 'type="checkbox"'),
  exclusive: foldOf('radio', 'type="radio" name="group"')
};

const reactMarkup: Record<FoldType, Line[]> = {
  inclusive: lines.fromExhibit(carve.between(inclusiveAccordionSource, '<li key={heading} className="fold">', '</li>')),
  exclusive: lines.fromExhibit(carve.between(exclusiveAccordionSource, '<li className="fold" key={heading}>', '</li>'))
};

const collapsedRule: Line[] = lines.fromExhibit(carve.unit(accordionsCss, '.info-toggle:not(:checked) ~ .info {'));

const offScreen: Line[] = carve.unit(placementCss, '.off-screen {');

const barLayout: Line[] = lines.fromExhibit(carve.unit(accordionsCss, '&:not(.close) .info-label {'));

const barLook: Line[] = [
  ...carve.between(surfaceCss, '.inverse-filled {', 'background: var(--field-inverse);'),
  lines.aside('  /* …its focus, hover and disabled rules */'), lines.plain('}'), lines.blank,
  ...carve.unit(surfaceCss, '.field-outlined {'), lines.blank,
  ...carve.elided(carve.unit(surfaceCss, '.attentive:where(:not(:disabled, [aria-disabled="true"])) {'), '&:focus-visible,',
    '&:active {', '/* …its focus and hover rules */')
];

const arrow: Line[] = [
  ...barLayout, lines.blank,
  ...lines.fromExhibit(carve.unit(accordionsCss, '.opening-arrow::after {')), lines.blank,
  ...lines.fromExhibit(carve.unit(accordionsCss, '.info-toggle:checked ~ .info-label::after {'))
];

const cornerBorders: Line[] = carve.unit(surfaceCss, '.corner-after::after {');

const approachedBar: Line[] = [
  ...carve.unit(surfaceCss, '@media (hover: hover) {\n  :hover ~ .prior-approached'), lines.blank,
  ...carve.unit(surfaceCss, ':focus-visible ~ .prior-approached {')
];

const panel: Line[] = [
  ...lines.fromExhibit(carve.unit(accordionsCss, '.info,\n    .info-text {')), lines.blank,
  ...lines.fromExhibit(carve.unit(accordionsCss, '.info {\n      overflow: hidden;')), lines.blank,
  ...collapsedRule
];

const section: Line[] = [
  ...lines.fromExhibit(carve.unit(accordionsCss, '.info-text {\n      overflow-y')), lines.blank,
  ...lines.fromExhibit(carve.unit(accordionsCss, '.info-paragraph {'))
];

const focusRing: Line[] = carve.unit(surfaceCss, '.focus-ringed {');

const closeMarkup: Line[] = lines.fromExhibit(carve.between(exclusiveAccordionSource, '<li className="fold close">', '</li>'));

const closeRule: Line[] = lines.fromExhibit(carve.unit(accordionsCss, '&.close {'));

export const rememberedFoldSamples = {
  markup, reactMarkup, collapsedRule, offScreen, barLayout, barLook, arrow, cornerBorders,
  approachedBar, panel, section, focusRing, closeMarkup, closeRule
};
