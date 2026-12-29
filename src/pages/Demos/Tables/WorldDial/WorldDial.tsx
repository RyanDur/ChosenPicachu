import {FC} from 'react';
import {WorldGlider, WorldNote} from '../world';
import './WorldDial.css';

export const WorldDial: FC = () => <section className="world-dial">
  <WorldGlider/>
  <WorldNote/>
</section>;
