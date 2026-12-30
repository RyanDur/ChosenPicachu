import {FC} from 'react';
import {Opener} from './Opener';
import {PagePlatesDrawing} from './PagePlatesDrawing';
import {PageIntroductions} from './PageIntroductions';
import './Home.css';

export const HomePage: FC = () =>
  <article className="home">
    <p className="claim">A page is built from all three at once, each with a concern of its own.</p>
    <PagePlatesDrawing/>
    <Opener/>
    <PageIntroductions/>
  </article>;
