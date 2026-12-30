export type TakerSide = 'bought' | 'sold';

// Coinbase marks a trade with the side of the order that was waiting, so a trade a buyer took is marked sell
export const coinbaseSide = (taken: TakerSide): 'buy' | 'sell' => taken === 'bought' ? 'sell' : 'buy';
