import {FC, useId} from 'react';
import {has, maybe} from '@ryandur/sand';
import {Search} from '@pages/Gallery/settings/Search';
import {useGallery} from '@pages/Gallery/wall';
import {museums} from '@components/museums';
import {GallerySettingsPopover} from './GallerySettingsPopover';
import '../../GalleryBars.css';
import '../../StandingSettings.css';
import './GallerySettings.css';

const SettingsButton: FC<{readonly popoverTarget: string}> = ({popoverTarget}) => {
  const {'gallery-search': search, 'gallery-tab': museum} = useGallery();
  const museumName = maybe(museum).map(museums.named).orElse('the gallery');
  const shown = has(search) ? `${museumName}, ${search}` : museumName;
  return <button type="button" popoverTarget={popoverTarget} aria-label={`Gallery settings: ${shown}`}
    className="header-settings gallery-readout backdrop borderless reachable">
    <span className="gallery-readout-tile field bold attentive">
      <span className="gallery-readout-words">
        <span>{museumName}</span>
        {has(search) && <span className="searched ellipsis italic">“{search}”</span>}
      </span>
    </span>
  </button>;
};

export const GallerySettings: FC = () => {
  const popover = useId();
  return <>
    <Search className="header-settings settings-standing"/>
    <SettingsButton popoverTarget={popover}/>
    <GallerySettingsPopover id={popover}/>
  </>;
};
