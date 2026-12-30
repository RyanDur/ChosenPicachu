import {maybe} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const settings = (): HTMLElement => screen.getByRole('group', {name: 'gallery settings'});

const pageInSettings = (): HTMLElement => within(settings()).getByRole('spinbutton', {name: 'Page'});
const perPageInSettings = (): HTMLElement => within(settings()).getByRole('spinbutton', {name: 'Per page'});
const searchFieldInSettings = (): HTMLElement => within(settings()).getByRole('combobox', {name: 'Search'});
const museumInSettings = (): HTMLElement => within(settings()).getByRole('combobox', {name: 'Museum'});
const settingsButton = (): HTMLElement => screen.getByRole('button', {name: /^Gallery settings/});

export const artGalleryPage = {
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
    within(museumInSettings())
      .getAllByRole<HTMLOptionElement>('option')
      .filter(({selected}) => selected)
      .map(({textContent}) => maybe(textContent).orElse(''))
      .join(),
  searchInSettings: (words: string): Promise<void> =>
    userEvent.type(searchFieldInSettings(), `${words}{Enter}`),
  sendSearchInSettings: (): Promise<void> =>
    userEvent.type(searchFieldInSettings(), '{Enter}'),
  typeInSettingsAndLeave: async (words: string): Promise<void> => {
    await userEvent.type(searchFieldInSettings(), words);
    await userEvent.tab();
  },
  clearSearchInSettings: async (): Promise<void> => {
    const field = searchFieldInSettings();
    await userEvent.clear(field);
    await userEvent.type(field, '{Enter}');
  },
  sizeInSettings: async (size: number): Promise<void> => {
    const field = perPageInSettings();
    await userEvent.clear(field);
    await userEvent.type(field, `${size}{Enter}`);
  },
  sizeInSettingsThenTab: async (size: number): Promise<void> => {
    const field = perPageInSettings();
    await userEvent.clear(field);
    await userEvent.type(field, String(size));
    await userEvent.tab();
  },
  standingSettings: (): HTMLElement => screen.getByRole('complementary', {name: 'gallery settings'}),
  settingsButton,
  opensSettings: (): Promise<void> => userEvent.click(settingsButton()),
  closesSettings: (): Promise<void> => userEvent.click(settingsButton()),
  settings,
  settingsIfOpen: (): HTMLElement | null => screen.queryByRole('group', {name: 'gallery settings'}),
  buttonsInSettings: (): HTMLElement[] => within(settings()).queryAllByRole('button'),
  museumInSettings,
  searchFieldInSettings,
  perPageInSettings,
  pageInSettings,
  moveIntoPageInSettings: (): Promise<void> => userEvent.click(pageInSettings()),
  sendPageShownInSettings: (): Promise<void> => userEvent.type(pageInSettings(), '{Enter}'),
  leavesTheField: (): Promise<void> => userEvent.tab(),
  typePageInSettings: async (page: string): Promise<void> => {
    await userEvent.clear(pageInSettings());
    await userEvent.type(pageInSettings(), page);
  },
  sendPageInSettings: async (page: number): Promise<void> => {
    await userEvent.clear(pageInSettings());
    await userEvent.type(pageInSettings(), `${page}{Enter}`);
  },
  chooseMuseum: (name: string): Promise<void> =>
    userEvent.selectOptions(museumInSettings(), name),
  museumsOffered: (): string[] =>
    within(museumInSettings())
      .getAllByRole('option')
      .map(({textContent}) => maybe(textContent).orElse(''))
};
