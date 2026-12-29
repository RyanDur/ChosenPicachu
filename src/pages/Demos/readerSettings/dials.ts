import type {World} from './readerSettings';

const world = <Drawn>(chosen: World, cases: Record<World, () => Drawn>): Drawn => cases[chosen]();

export const dials = {world};
