import {FC} from 'react';
import {has} from '@ryandur/sand';
import type {Language} from './language';
import {partLanguages} from './part-languages';
import './PartLanguages.css';

export const PartLanguages: FC<{languages: readonly Language[]}> = ({languages}) =>
  has(languages) && <p className="part-languages caption">
    <span className="off-screen">{partLanguages.spoken(languages)}</span>
    {partLanguages.drawn.map(language => languages.includes(language)
      ? <span key={language} className="part-language-used field-inverse-filled inverse-ink" aria-hidden="true">
        {partLanguages.markOf(language)}
      </span>
      : <span key={language} className="part-language-unused muted-dashed-outline muted-ink" aria-hidden="true">
        {partLanguages.markOf(language)}
      </span>)}
  </p>;
