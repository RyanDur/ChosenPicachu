import {FC} from 'react';
import {Feedback} from '@feedback/Feedback';
import {SideNav, siteNav} from './SideNav';
import './Rail.css';

export const Rail: FC = () =>
  <section className="rail backdrop backdrop-below" aria-label="pages and feedback">
    <SideNav/>
    <Feedback/>
    <button type="button" className="menu-button path rail-path bold attentive field borderless reachable" popoverTarget={siteNav.id}>Menu</button>
  </section>;
