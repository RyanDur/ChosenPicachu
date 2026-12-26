import {FC} from 'react';
import {PageControl} from '@pages/Gallery/PageControl';
import {PageSendsContext} from '@pages/Gallery/PageControl/sends';
import './GallerySettings.css';

export const GalleryAside: FC = () =>
  <aside id="filter" className="filter field backdrop-below settings-standing" aria-label="gallery settings">
    <PageSendsContext><PageControl/></PageSendsContext>
  </aside>;
