import {FC} from 'react';
import {WorldGlider} from './WorldGlider';
import {WorldNote} from './WorldNote';
import './WorldDial.css';

export const WorldDial: FC = () => <section className="world-dial">
  <WorldGlider/>
  <WorldNote/>
</section>;
