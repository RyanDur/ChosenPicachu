import {FC} from 'react';
import {has} from '@ryandur/sand';
import {ResultNote} from '@pages/Demos/Exhibit';
import {EntranceNote} from './EntranceNote';
import {LessMotionNote} from './LessMotionNote';
import {RoomNote} from './RoomNote';
import {TabOrderNote} from './TabOrderNote';
import {useChosenBanner} from '../useChosenBanner';

export const BannerNotes: FC = () => {
  const {lands, from, goes} = useChosenBanner();
  return <>
    {(has(from) || has(goes)) && <p className="paragraph">The times the motion reads, at the top of the style
      sheet, are custom properties named once in the site’s timing.css.</p>}
    <p className="paragraph"><code className="monospaced">popover="manual"</code> makes a popover that stays open
      until we close it. A plain popover closes when we click outside it or press Escape, which suits a menu. A banner
      has to wait for its reader.</p>
    <p className="paragraph">As with the menu, this site’s reset takes away the browser’s centering, so the banner
      gets margin: auto back.</p>
    {has(lands) && <ResultNote label="Where it lands:">we write over the banner’s own margin: auto. A side with the
      site’s 16px gap, var(--base-x-2), holds the banner near that edge, and a side with auto gives way. The banner
      needs no anchor, because it belongs to the window and not to its button. On a phone, the site lifts the bottom
      places above its own bars.</ResultNote>}
    <EntranceNote/>
    {has(goes) && <ResultNote label="More than one:">the popover becomes a panel, and each banner is an item in its
      list. Save’s popovertarget shows the panel, and script opens an item. When we press ×, script gives that
      item the class closed and makes it inert, so Tab skips its × while it slides away.
      The style sheet hides it with display: none, and allow-discrete makes that wait until any slide has
      ended. Once no item is open, :has() hides the empty panel as well, so a screen reader meets no empty
      list.</ResultNote>}
    <RoomNote/>
    <LessMotionNote/>
    <ResultNote label="For a screen reader:">showing a popover announces nothing, so the site’s banner panel is also
      an alert, and a screen reader reads out the news it holds.</ResultNote>
    <TabOrderNote/>
    <ResultNote label="Compared with:">nothing. The top layer is above every stacking context on the
      page.</ResultNote>
  </>;
};
