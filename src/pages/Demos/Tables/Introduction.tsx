import {TabLink} from '@pages/Demos/TabLink';
import {DemoLink} from '@pages/Demos/DemoLink';
import {maybeTaughtAt} from '@pages/Demos/Charts';
import {PartLink, PartTermLink} from '@pages/Demos/ZIndexDemo';
import {FC} from 'react';
import {DemoTopics} from '@pages/Demos';

export const TablesIntroduction: FC = () =>
  <header className="tab-introduction">
    <p className="paragraph">A table of live trades is the hardest thing on this site: its rows change while you read
      them, and this one also lets you drag a column or a row to a new place, resize a column, and sort by one.</p>
    <p className="paragraph">This tab assumes the <TabLink to={DemoTopics.charts}>charts tab</TabLink>’s live feed
      and trades, Maybe from the second step of its <DemoLink to={maybeTaughtAt}>Price line part</DemoLink>,
      the <TabLink to={DemoTopics.dragAndDrop}>drag sort tab</TabLink>’s drag,
      the <TabLink to={DemoTopics.zIndex}>z-index tab</TabLink>’s popover, top layer and React with its
      component, state and event, and a class and a dial from the <TabLink to={DemoTopics.accordions}>accordions
        tab</TabLink>. The rest is new here.</p>
    <p className="paragraph">The bug most of us have met is the fight between the drag and the data: a column that jumps
      back when a row updates, a drag that stutters because the page is measured on every move, a sort that undoes a
      move or a move that undoes a sort.</p>
    <p className="paragraph">State is the values a page holds and draws from, as taught in the z-index
      part <PartLink part="why-the-popover-wins"/>. This page’s view is that the columns and the rows’ order are the
      state, and the data never moves: a trade rewrites a row’s values under the id the row keeps, the arrangement is a
      separate thing the reader owns, and everything a drag needs is measured once, at the grab.</p>
    <p className="paragraph">Every pixel of the drag is drawn from pointer events, the
      browser’s <PartTermLink part="why-the-popover-wins">events</PartTermLink> for a mouse, a finger and a pen alike,
      with no drag-and-drop library. The table is built twice, once with HTML, CSS and JavaScript raw and once in React,
      and the same state sits under both. React is the library this site’s script is written in, as taught in the
      z-index part <PartLink part="why-the-popover-wins"/>.</p>
    <p className="paragraph">By the end you can drag a column or a row with the pointer or the arrow keys while trades
      keep landing, resize a column by drag or by keyboard, sort and end a sort by moving a row, and say why the table
      never fights the data. The exhibit below is live; grab a header between the first and the last, or any row’s grip,
      and move it.</p>
  </header>;
