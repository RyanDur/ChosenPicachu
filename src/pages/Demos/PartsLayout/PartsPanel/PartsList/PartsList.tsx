import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {usePartsIndex} from '../../usePartsIndex';
import {PartsIndexGroup} from './PartsIndexGroup';
import {PartsIndexLink} from './PartsIndexLink';
import {PartLanguages} from './PartLanguages';
import {PartsEntryContext} from './partsEntryContext';
import {PartsEntry, partsIndex} from '../../partsIndex';
import '../PartsIndex.css';

const entryKey = ({to, heading}: Pick<PartsEntry, 'to' | 'heading'>): string => `${to}${maybe(heading).orElse('')}`;

export const PartsList: FC = () => {
  const groups = usePartsIndex();
  return <>{groups.map(({label, entries}, at) => {
    const start = partsIndex.startOf(groups, at);
    const items = entries.map(entry => <PartsEntryContext key={entryKey(entry)} value={entry}>
      <li className="parts-index-entry muted-rule-below">
        <PartsIndexLink to={entry.to}>{entry.name}</PartsIndexLink>
        <PartLanguages/>
        <p className="says paragraph">{entry.says}</p>
      </li>
    </PartsEntryContext>);
    return maybe(label).either(
      labeled => <PartsIndexGroup key={labeled} label={labeled} start={start}>{items}</PartsIndexGroup>,
      () => <ol key={start} className="parts-index-list numbered" start={start}>{items}</ol>);
  })}
  {partsIndex.languagesMarked(groups) && <p className="caption" aria-hidden="true">
    A filled mark means the part uses that language.
  </p>}
  </>;
};
