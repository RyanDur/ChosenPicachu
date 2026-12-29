import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {useListedParts} from '../../useListedParts';
import {PartsIndexGroup} from './PartsIndexGroup';
import {PartsIndexLink} from './PartsIndexLink';
import {PartLanguages} from './PartLanguages';
import {ListedEntryContext} from './listedEntryContext';
import {PartsEntry, partsListed} from '../../partsListed';
import '../PartsIndex.css';

const entryKey = ({to, heading}: Pick<PartsEntry, 'to' | 'heading'>): string => `${to}${maybe(heading).orElse('')}`;

export const PartsList: FC = () => {
  const groups = useListedParts();
  return <>{groups.map(({label, entries}, at) => {
    const start = partsListed.startOf(groups, at);
    const items = entries.map(entry => <ListedEntryContext key={entryKey(entry)} value={entry}>
      <li className="parts-index-entry muted-rule-below">
        <PartsIndexLink to={entry.to}>{entry.name}</PartsIndexLink>
        <PartLanguages/>
        <p className="says paragraph">{entry.says}</p>
      </li>
    </ListedEntryContext>);
    return maybe(label).either(
      labeled => <PartsIndexGroup key={labeled} label={labeled} start={start}>{items}</PartsIndexGroup>,
      () => <ol key={start} className="parts-index-list numbered" start={start}>{items}</ol>);
  })}
  {partsListed.languagesMarked(groups) && <p className="caption" aria-hidden="true">
    A filled mark means the part uses that language.
  </p>}
  </>;
};
