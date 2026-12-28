import {FC, PropsWithChildren} from 'react';

export const PeriodSample: FC<Required<PropsWithChildren<{name: string}>>> = ({name, children}) =>
  <pre className="period-markup edged-card caption monospaced focus-ringed" tabIndex={0}
    role="group"
    aria-label={name}><code>{children}</code></pre>;
