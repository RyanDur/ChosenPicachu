import {FC, PropsWithChildren} from 'react';
import {Exhibit, ExhibitFoot} from '../Exhibit';

const name = 'The table, standing still';

export const StillExhibit: FC<PropsWithChildren> = ({children}) =>
  <Exhibit name={name}>
    {children}
    <ExhibitFoot>
      <strong className="bold">{`${name}.`}</strong> Headers on both axes, columns that hold their widths, and
      numbers from the exchange or a made-up set.
    </ExhibitFoot>
  </Exhibit>;
