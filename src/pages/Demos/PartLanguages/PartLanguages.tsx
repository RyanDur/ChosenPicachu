import {FC} from 'react';
import {has} from '@ryandur/sand';
import {languagesUsed} from './languagesUsed';
import {useListedEntry} from '../useListedEntry';
import './PartLanguages.css';

export const PartLanguages: FC = () => {
  const {languages} = useListedEntry();
  return has(languages) && <>
    <p className="off-screen">{languagesUsed.spoken(languages)}</p>
    <ul className="part-languages caption" aria-hidden="true">
      {languagesUsed.drawn.map(language => <li key={language} className={languages.includes(language)
        ? 'language-mark inverse-ink field-inverse-filled field-inverse-outlined rounded-corners'
        : 'language-mark muted-ink muted-dashed-outline rounded-corners'}>{languagesUsed.badgeOf(language)}</li>)}
    </ul>
  </>;
};
