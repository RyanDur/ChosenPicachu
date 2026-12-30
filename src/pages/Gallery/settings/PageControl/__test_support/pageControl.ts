import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {artGalleryPage} from '@pages/Gallery/__test_support';

const pageField = (): HTMLElement => within(artGalleryPage.standingSettings()).getByRole('spinbutton', {name: 'Page'});
const sizeField = (): HTMLElement =>
  within(artGalleryPage.standingSettings()).getByRole('spinbutton', {name: 'Per page'});
const goButton = (): HTMLElement => within(artGalleryPage.standingSettings()).getByRole('button', {name: 'Go'});

const typedOver = async (field: HTMLElement, words: string): Promise<void> => {
  await userEvent.clear(field);
  await userEvent.type(field, words);
};

export const pageControl = {
  pageField,
  sizeField,
  goButton,
  pageFieldHolds: (page: number): Promise<void> => waitFor(() => {
    const field = pageField();
    if (field instanceof HTMLInputElement && field.valueAsNumber === page) return;
    throw new Error(`the page field is not at ${page}`);
  }),
  typePage: (page: string): Promise<void> => typedOver(pageField(), page),
  rubOutPage: (): Promise<void> => userEvent.clear(pageField()),
  sendWithEnter: (): Promise<void> => userEvent.type(pageField(), '{Enter}'),
  sendSizeWithEnter: (): Promise<void> => userEvent.type(sizeField(), '{Enter}'),
  sendWithEnterThenTab: async (): Promise<void> => {
    await userEvent.type(pageField(), '{Enter}');
    await userEvent.tab();
  },
  typeSize: (size: string): Promise<void> => typedOver(sizeField(), size),
  rubOutSize: (): Promise<void> => userEvent.clear(sizeField()),
  go: (): Promise<void> => userEvent.click(goButton()),
  tabToGo: async (): Promise<void> => {
    await userEvent.tab();
    await userEvent.tab();
  },
  sendFromGo: async (): Promise<void> => {
    await userEvent.keyboard('{Enter}');
  },
  nextPage: (): Promise<void> => userEvent.click(screen.getByRole('link', {name: 'next page'}))
};
