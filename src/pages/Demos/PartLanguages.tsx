import {FC} from 'react';
import {has} from '@ryandur/sand';
import {partLanguages} from './part-languages';
import {useListedEntry} from './useListedEntry';
import './PartLanguages.css';

export const PartLanguages: FC = () => {
  const {languages} = useListedEntry();
  return has(languages) && <>
    <p className="off-screen">{partLanguages.spoken(languages)}</p>
    <ul className="part-languages caption" aria-hidden="true">
      {partLanguages.drawn.map(language => languages.includes(language)
        ? <li key={language}
          className="language-mark inverse-ink field-inverse-filled field-inverse-outlined rounded-corners">
          {partLanguages.markOf(language)}
        </li>
        : <li key={language} className="language-mark muted-ink muted-dashed-outline rounded-corners">
          {partLanguages.markOf(language)}
        </li>)}
    </ul>
  </>;
};
