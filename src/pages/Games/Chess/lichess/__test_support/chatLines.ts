import {ChatLine} from '../gameChat';

// the order a line was learned in only keeps the log's elements, so a spec reads who said it and what
const said = (by: ChatLine['by'], text: string): ChatLine => expect.objectContaining({by, text});

export const chatLines = {said};
