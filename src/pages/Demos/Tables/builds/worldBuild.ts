import type {World} from '../../readerSettings';

const of = <Drawn>(chosen: World, cases: Record<World, () => Drawn>): Drawn => cases[chosen]();

export const worldBuild = {of};
