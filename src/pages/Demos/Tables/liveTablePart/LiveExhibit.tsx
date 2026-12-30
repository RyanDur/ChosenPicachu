import {FC, PropsWithChildren} from 'react';
import {Exhibit} from '../../Exhibit';

const name = 'The table, kept current by a store';

export const LiveExhibit: FC<PropsWithChildren> = ({children}) =>
  <Exhibit name={name}>
    {children}
    <p className="paragraph">
      <strong className="bold">{`${name}.`}</strong> A trade becomes an action, the store holds the trades, and the
      table asks the store for its rows.
    </p>
  </Exhibit>;
