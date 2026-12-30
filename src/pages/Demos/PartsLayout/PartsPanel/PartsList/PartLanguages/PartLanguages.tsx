import {FC} from 'react';
import {has} from '@ryandur/sand';
import {languageMarks} from './languageMarks';
import {usePartsEntry} from '../usePartsEntry';
import './PartLanguages.css';

export const PartLanguages: FC = () => {
  const {languages} = usePartsEntry();
  return has(languages) && <>
    <p className="off-screen">{languageMarks.spoken(languages)}</p>
    <ul className="part-languages caption" aria-hidden="true">
      {languageMarks.drawn.map(language => <li key={language} className={languages.includes(language)
        ? 'language-mark inverse-ink field-inverse-filled field-inverse-outlined rounded-corners'
        : 'language-mark muted-ink muted-dashed-outline rounded-corners'}>{languageMarks.badgeOf(language)}</li>)}
    </ul>
  </>;
};
