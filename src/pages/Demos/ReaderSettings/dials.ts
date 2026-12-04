import type {World} from './reader-settings';

const world = <Drawn>(chosen: World, cases: Record<World, () => Drawn>): Drawn => cases[chosen]();

export const dials = {world};
