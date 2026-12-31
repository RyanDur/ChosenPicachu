import type {LichessRequest} from '../playerRequest';

export type PublicRequest = LichessRequest & {readonly leaving: AbortSignal};
