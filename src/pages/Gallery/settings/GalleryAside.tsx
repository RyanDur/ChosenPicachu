import {FC} from 'react';
import {PageControl} from '@pages/Gallery/settings/PageControl';
import './standingSettings.css';

export const GalleryAside: FC = () =>
  <aside id="filter" className="filter field backdrop-below settings-standing" aria-label="gallery settings">
    <PageControl/>
  </aside>;
