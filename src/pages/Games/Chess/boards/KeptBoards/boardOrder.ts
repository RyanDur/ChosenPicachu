import {not, some} from '@ryandur/sand';
import {gameReading} from '@components/chess/game';
import {GameList, emptyGameList} from '@components/lichess/listedGames';
import {recordedGame} from '../../recordedGame';
import {KeptGame} from '../../keptGames';

const hasEnded = (kept: KeptGame): boolean => gameReading.of(recordedGame.of(kept, some(kept))).hasEnded();

export const boardOrder = {
  stillGoingFirst: (
    kept: readonly KeptGame[], {going, finished}: Pick<GameList, 'going' | 'finished'> = emptyGameList
  ): readonly string[] => {
    const listed = [...going, ...finished];
    const onlyKept = kept.filter(({id}) => listed.every(online => online.id !== id));
    const ended = [...finished, ...onlyKept.filter(hasEnded)].sort((one, other) => other.lastPlayed - one.lastPlayed);
    return [...going, ...onlyKept.filter(found => not(hasEnded(found))), ...ended].map(({id}) => id);
  }
};
