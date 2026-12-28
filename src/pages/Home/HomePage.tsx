import {FC} from 'react';
import {Opener} from './Opener';
import {PagePulledApart} from './PagePulledApart';
import {Doors} from './Doors';
import './Home.css';

export const HomePage: FC = () =>
  <article className="home">
    <p className="claim">A page is built from all three at once, each with a concern of its own.</p>
    <PagePulledApart/>
    <Opener/>
    <Doors/>
  </article>;
