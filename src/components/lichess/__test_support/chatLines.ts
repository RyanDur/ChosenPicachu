import {ChatLine} from '../followedGame';

const said = (by: ChatLine['by'], text: string): ChatLine => expect.objectContaining({by, text});

export const chatLines = {said};
