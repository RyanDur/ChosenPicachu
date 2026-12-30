import {FC} from 'react';
import {has} from '@ryandur/sand';
import {usedLanguages} from './usedLanguages';
import {usePartsEntry} from '../usePartsEntry';
import './PartLanguages.css';

export const PartLanguages: FC = () => {
  const {languages} = usePartsEntry();
  return has(languages) && <>
    <p className="off-screen">{usedLanguages.spoken(languages)}</p>
    <ul className="part-languages caption" aria-hidden="true">
      {usedLanguages.drawn.map(language => <li key={language} className={languages.includes(language)
        ? 'language-mark inverse-ink field-inverse-filled field-inverse-outlined rounded-corners'
        : 'language-mark muted-ink muted-dashed-outline rounded-corners'}>{usedLanguages.badgeOf(language)}</li>)}
    </ul>
  </>;
};
