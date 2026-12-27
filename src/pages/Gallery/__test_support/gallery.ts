import {maybe, not} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const gallerySettingsPopover = () =>
  maybe(screen.getAllByRole('group', {hidden: true})
    .find(group => not(maybe(within(group).queryByRole('combobox', {name: 'Museum', hidden: true})).isNothing)))
    .either(popover => within(popover), () => {
      throw new Error('no gallery settings popover on the page');
    });

const pageInSettings = (): HTMLElement =>
  gallerySettingsPopover().getByRole('spinbutton', {name: 'Page', hidden: true});

export const galleryPage = {
  headerShows: (title: string): Promise<HTMLElement> => within(screen.getByRole('banner')).findByText(title),
  museumsAppear: (): Promise<HTMLElement> => screen.findByRole('navigation', {name: 'museums'}),
  museumsIfAny: (): HTMLElement | null => screen.queryByRole('navigation', {name: 'museums'}),
  museumAppears: (name: string): Promise<HTMLElement> => screen.findByRole('link', {name}),
  museum: (name: string): HTMLElement => screen.getByRole('link', {name}),
  museumIfAny: (name: string): HTMLElement | null => screen.queryByRole('link', {name}),
  currentMuseums: async (): Promise<(string | null)[]> =>
    (await within(await screen.findByRole('navigation', {name: 'museums'})).findAllByRole('link', {current: 'page'}))
      .map(({textContent}) => textContent),
  enter: async (name: string): Promise<void> => userEvent.click(await screen.findByRole('link', {name})),
  emptyWallIfAny: (): HTMLElement | null => screen.queryByAltText('the museum answered with nothing'),
  noMuseumOpen: (): Promise<HTMLElement> => screen.findByAltText('no museum is open'),
  urlSearch: (): HTMLElement => screen.getByRole('status', {name: 'url search'}),
  pagination: (): HTMLElement => screen.getByRole('navigation', {name: 'pagination'}),
  nextPage: (): Promise<void> => userEvent.click(screen.getByRole('link', {name: 'next page'})),
  museumChosen: (): string =>
    within(screen.getByRole('combobox', {name: 'Museum', hidden: true}))
      .getAllByRole<HTMLOptionElement>('option', {hidden: true})
      .filter(({selected}) => selected)
      .map(({textContent}) => maybe(textContent).orElse(''))
      .join(),
  searchInSettings: (words: string): Promise<void> =>
    userEvent.type(gallerySettingsPopover().getByRole('combobox', {name: 'Search', hidden: true}), `${words}{Enter}`),
  sendSearchInSettings: (): Promise<void> =>
    userEvent.type(gallerySettingsPopover().getByRole('combobox', {name: 'Search', hidden: true}), '{Enter}'),
  typeInSettingsAndLeave: async (words: string): Promise<void> => {
    await userEvent.type(gallerySettingsPopover().getByRole('combobox', {name: 'Search', hidden: true}), words);
    await userEvent.tab();
  },
  clearSearchInSettings: async (): Promise<void> => {
    const field = gallerySettingsPopover().getByRole('combobox', {name: 'Search', hidden: true});
    await userEvent.clear(field);
    await userEvent.type(field, '{Enter}');
  },
  sizeInSettings: async (size: number): Promise<void> => {
    const field = gallerySettingsPopover().getByRole('spinbutton', {name: 'Per page', hidden: true});
    await userEvent.clear(field);
    await userEvent.type(field, `${size}{Enter}`);
  },
  sizeInSettingsThenMoveToThePage: async (size: number): Promise<void> => {
    const field = gallerySettingsPopover().getByRole('spinbutton', {name: 'Per page', hidden: true});
    await userEvent.clear(field);
    await userEvent.type(field, String(size));
    await userEvent.click(pageInSettings());
  },
  opensSettings: (): Promise<void> => userEvent.click(screen.getByRole('button', {name: /^Gallery settings/})),
  pageInSettings,
  typePageInSettings: async (page: string): Promise<void> => {
    await userEvent.clear(pageInSettings());
    await userEvent.type(pageInSettings(), page);
  },
  sendPageInSettings: async (page: number): Promise<void> => {
    await userEvent.clear(pageInSettings());
    await userEvent.type(pageInSettings(), `${page}{Enter}`);
  },
  chooseMuseum: (name: string): Promise<void> =>
    userEvent.selectOptions(screen.getByRole('combobox', {name: 'Museum', hidden: true}), name),
  museumsOffered: (): string[] =>
    within(screen.getByRole('combobox', {name: 'Museum', hidden: true}))
      .getAllByRole('option', {hidden: true})
      .map(({textContent}) => maybe(textContent).orElse(''))
};
