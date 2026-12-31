import {FC, useId} from 'react';
import {has} from '@ryandur/sand';
import {Search} from '@pages/Gallery/settings/Search';
import {useGallery} from '@pages/Gallery/wall';
import {GallerySettingsPopover} from './GallerySettingsPopover';
import '../../GalleryBars.css';
import '../../StandingSettings.css';
import './GallerySettings.css';

const SettingsButton: FC<{readonly popoverTarget: string}> = ({popoverTarget}) => {
  const {'gallery-search': search, museumName} = useGallery();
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
