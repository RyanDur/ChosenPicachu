import {screen, within} from '@testing-library/react';

const refusal = 'the museum refused to answer';
const loading = {name: 'loading piece'};

export const piecePage = {
  loadingAppears: (): Promise<HTMLElement> => screen.findByRole('progressbar', loading),
  loadingIfAny: (): HTMLElement | null => screen.queryByRole('progressbar', loading),
  title: (): HTMLElement => screen.getByRole('heading', {level: 1}),
  artistAppears: (artist: string): Promise<HTMLElement> => screen.findByText(artist),
  artist: (artist: string): HTMLElement => screen.getByText(artist),
  refusalAppears: (): Promise<HTMLElement> => screen.findByAltText(refusal),
  easel: (): HTMLElement => screen.getByRole('figure'),
  easelIfAny: (): HTMLElement | null => screen.queryByRole('figure'),
  picture: (alt: string): HTMLElement => within(screen.getByRole('figure')).getByAltText(alt),
  linkOnTheEaselIfAny: (): HTMLElement | null => within(screen.getByRole('figure')).queryByRole('link'),
  troubleSaid: (words: string): HTMLElement => within(screen.getByRole('alert')).getByText(words)
};
