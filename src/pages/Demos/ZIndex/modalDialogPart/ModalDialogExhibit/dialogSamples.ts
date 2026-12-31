import {Line, lines} from '@components/samples';

const questionAndAnswers: Line[] = [
  lines.plain('    <p id="question">Delete this card?</p>'),
  lines.plain('    <form method="dialog">'),
  lines.plain('      <button>Cancel</button>'),
  lines.plain('      <button>Delete</button>'),
  lines.plain('    </form>')
];

const modalMarkup: Line[] = [
  lines.plain('<section class="card one">'),
  lines.plain('  <p>Card one</p>'),
  ...lines.marked([
    lines.plain('  <button commandfor="delete-this-card" command="show-modal">Delete card</button>'),
    lines.plain('  <dialog id="delete-this-card" aria-labelledby="question">'),
    ...questionAndAnswers,
    lines.plain('  </dialog>')
  ]),
  lines.plain('</section>'),
  lines.plain('<section class="card two">…</section>')
];

const shownMarkup: Line[] = [
  lines.plain('<section class="card one">'),
  lines.plain('  <p>Card one</p>'),
  lines.plain('  <button>Delete card</button>'),
  ...lines.marked([
    lines.plain('  <dialog aria-labelledby="question">'),
    ...questionAndAnswers,
    lines.plain('  </dialog>')
  ]),
  lines.plain('</section>'),
  lines.plain('<section class="card two">…</section>')
];

const showScript: Line[] = [lines.plain('// when we press Delete card'), ...lines.marked([lines.plain('dialog.show();')])];

export const dialogSamples = {modalMarkup, shownMarkup, showScript};
