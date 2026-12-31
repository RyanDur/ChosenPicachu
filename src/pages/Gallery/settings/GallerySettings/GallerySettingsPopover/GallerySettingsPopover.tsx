import {FC, Fragment, ToggleEvent, useReducer} from 'react';
import {usePopoverClosing} from '@page/popoverClosing';
import {MuseumRow} from './MuseumRow';
import {PageRow} from './PageRow';
import {SearchRow} from './SearchRow';
import {SizeRow} from './SizeRow';
import {SettingsExitContext} from './settingsExitContext';
import {settingsFields} from './settingsFields';
import './GallerySettingsPopover.css';

export const GallerySettingsPopover: FC<{readonly id: string}> = ({id}) => {
  const [drawn, dispatch] = useReducer(settingsFields.reduce, settingsFields.initial);
  const closing = usePopoverClosing({
    closesPastPhone: true,
    leavesBehind: () => dispatch(settingsFields.sentAway())
  });
  const fillsFromAddress = (event: ToggleEvent<HTMLElement>): void => {
    closing.onBeforeToggle(event);
    if (event.newState === 'open') dispatch(settingsFields.opened());
  };
  return <fieldset id={id} ref={closing.ref} popover="auto"
    className="gallery-settings-popover phone-popover backdrop veiled" onBeforeToggle={fillsFromAddress}>
    <legend className="off-screen">gallery settings</legend>
    <SettingsExitContext.Provider value={closing.isLeaving}>
      <Fragment key={drawn}>
        <MuseumRow/>
        <SearchRow/>
        <SizeRow/>
        <PageRow/>
      </Fragment>
    </SettingsExitContext.Provider>
  </fieldset>;
};
