import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type ShownImage = {title: string; alt: string};

const loading = {name: 'loading'};

export const image = ({title, alt}: ShownImage) => ({
  loading: (): HTMLElement => screen.getByRole('progressbar', loading),
  loadingIfAny: (): HTMLElement | null => screen.queryByRole('progressbar', loading),
  picture: (): HTMLElement => screen.getByAltText(alt),
  linkIfAny: (): HTMLElement | null => screen.queryByRole('link', {name: title}),
  standInIfAny: (): HTMLElement | null => screen.queryByAltText(/would not load|has nothing to show/),
  nothingToShow: (): HTMLElement => screen.getByAltText(`${title} has nothing to show`),
  open: (): Promise<void> => userEvent.click(screen.getByRole('link', {name: title}))
});
