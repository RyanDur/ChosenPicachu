import {is, maybe, not} from '@ryandur/sand';
import {isInaccessible, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {itemHeadedBy} from '@__test_support/headed-item';
import {paragraphOpening} from '@__test_support/paragraph';

const research = (): HTMLElement => screen.getByRole('region', {name: 'The research'});
const concert = (): HTMLElement => screen.getByRole('region', {name: 'The concert'});
const story = (name: string): HTMLElement => screen.getByRole('region', {name});
const epigraphOf = (name: string): HTMLElement => within(story(name)).getByRole('figure');
const storyMoments = (name: string): HTMLElement => within(story(name)).getByRole('list', {name: `${name}, the moments it rests on`});
const openFullerStory = async (title: string): Promise<void> =>
  userEvent.click(within(itemHeadedBy('the timeline', title)).getByText('the fuller story'));
const timeline = (): HTMLElement => screen.getByRole('list', {name: 'the timeline'});
const shelvedWorks = (): HTMLElement[] => within(research()).getAllByRole('listitem', {hidden: true});
const momentLinkUnder = (heading: string, title: string, name: string): HTMLElement =>
  within(itemHeadedBy(heading, title)).getByRole('link', {name, hidden: true});

export const recordPage = {
  arrived: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The research'}),
  title: (): HTMLElement => screen.getByRole('heading', {name: 'The record', level: 1}),
  findMomentTitle: (name: string): Promise<HTMLElement> => screen.findByRole('heading', {name}),
  momentsTold: async (): Promise<string | undefined> =>
    maybe(/one sentence said ([a-z-]+) ways/.exec((await screen.findByText(/one sentence said/)).textContent))
      .map(said => said[1]).orElse(undefined),
  paragraphOpening,
  argument: (): HTMLElement => screen.getByText(/^The home page says what each language is for/),
  parts: (): HTMLElement => screen.getByText(/^The page supports that in four parts/),
  openingQuotation: (): HTMLElement => screen.getByText(/a web of nodes in which the user can browse at will/),
  storyHeading: (name: string): HTMLElement => within(story(name)).getByRole('heading', {level: 2, name}),
  plateLetteringHeard: (name: string, words: string[]): string[] =>
    words.filter(word => not(isInaccessible(within(story(name)).getByText(word)))),
  storyEpigraph: (name: string): HTMLElement => within(epigraphOf(name)).getByRole('blockquote'),
  storyEpigraphSource: (name: string): HTMLElement => within(epigraphOf(name)).getByRole('link'),
  footerLinks: (): (string | null)[] =>
    [screen.getByText(/^The Record ends here/), screen.getByText(/^run from simple to expert/)]
      .flatMap(paragraph => within(paragraph).getAllByRole('link'))
      .map(link => link.getAttribute('href')),
  concertLink: (name: string): HTMLElement =>
    within(screen.getByRole('region', {name: 'The concert'})).getByRole('link', {name}),
  storyParagraphs: (name: string): HTMLElement[] => within(story(name)).getAllByRole('paragraph')
    .filter(paragraph => not(epigraphOf(name).contains(paragraph))),
  storyQuotations: (name: string, quoted: string): HTMLElement[] => within(story(name)).getAllByRole('link', {name: quoted}),
  storyMomentsHeading: (name: string): HTMLElement => within(story(name)).getByRole('heading', {level: 3, name: 'the moments it rests on'}),
  storyMomentLines: (name: string): (string | null)[] => within(storyMoments(name)).getAllByRole('link').map(line => line.textContent),
  storyMomentLine: (name: string, line: string): HTMLElement => within(storyMoments(name)).getByRole('link', {name: line}),
  concert,
  concertLinks: (): (string | null)[][] => within(concert()).getAllByRole('link')
    .map(link => [link.textContent, link.getAttribute('href')]),
  followConcertLink: async (name: string): Promise<void> =>
    userEvent.click(within(concert()).getByRole('link', {name})),
  signpost: (name: string | RegExp): HTMLElement => screen.getByRole('link', {name}),
  signposts: (name: string): HTMLElement[] => screen.getAllByRole('link', {name}),
  followSignpost: async (name: string | RegExp): Promise<void> =>
    userEvent.click(await screen.findByRole('link', {name})),
  timelineHeading: (): HTMLElement => screen.getByRole('heading', {level: 2, name: 'How the web got its languages'}),
  timelineDates: (): string[] => within(timeline()).getAllByRole('time').map(date => date.textContent),
  timelineTitles: (): string[] => within(timeline()).getAllByRole('heading', {level: 3}).map(title => title.textContent),
  researchHeading: (): HTMLElement => within(research()).getByRole('heading', {name: 'The research', level: 2}),
  researchFold: (): HTMLElement => within(research()).getByRole('group', {hidden: true}),
  shelvedWorks,
  linksOfWork: (work: HTMLElement): HTMLElement[] => within(work).getAllByRole('link', {hidden: true}),
  shelvedReadings: (): {title: string; reads: string}[] => shelvedWorks().map(work => ({
    title: within(work).getByRole('link', {hidden: true}).textContent,
    reads: work.textContent
  })),
  shelvedSources: (): (string | null)[] => within(research()).getAllByRole('link', {hidden: true}).map(work => work.getAttribute('href')),
  sourcesLinked: (): string[] => {
    const shelf = research();
    return within(screen.getByRole('article')).getAllByRole('link', {hidden: true})
      .filter(link => not(shelf.contains(link)))
      .map(link => maybe(link.getAttribute('href')).orElse(''))
      .filter(source => new URL(source, window.location.href).origin !== window.location.origin);
  },
  openFullerStory,
  momentLink: (title: string, name: string): HTMLElement => momentLinkUnder('the timeline', title, name),
  momentLinkUnder,
  momentLinksUnder: (heading: string, title: string, name: string): HTMLElement[] =>
    within(itemHeadedBy(heading, title)).getAllByRole('link', {name, hidden: true}),
  followFromMoment: async (title: string, name: string): Promise<void> => {
    await openFullerStory(title);
    await userEvent.click(within(itemHeadedBy('the timeline', title)).getByRole('link', {name}));
  },
  followFromMomentInYear: async (year: string, title: string, name: string): Promise<void> => {
    await openFullerStory(year);
    await userEvent.click(within(itemHeadedBy('the timeline', title)).getByRole('link', {name}));
  },
  momentsOf: (year: string): (string | null)[][] => within(screen.getByRole('list', {name: year})).getAllByRole('listitem').map(moment => [
    within(moment).getByRole('time').getAttribute('datetime'),
    within(moment).getByRole('time').textContent,
    within(moment).getByText(/^(Structure|Presentation|Behavior)/).textContent,
    within(moment).getByRole('heading', {level: 4}).textContent
  ]),
  fullerStories: (): HTMLElement[] => within(screen.getByRole('list', {name: 'the timeline'})).getAllByRole('group')
    .filter(fold => is(within(fold).queryByText('the fuller story'))),
  periodSample: (name: string): HTMLElement => screen.getByRole('group', {name}),
  tabStopsIn: async (story: string): Promise<Element[]> => {
    const told = itemHeadedBy('the timeline', story);
    const reached: Element[] = [];
    within(told).getAllByRole('link')[0].focus();
    while (document.activeElement && told.contains(document.activeElement)) {
      reached.push(document.activeElement);
      await userEvent.tab();
    }
    return reached;
  },
  shelfHeadings: (): (string | null)[] => within(research()).getAllByRole('heading', {level: 3, hidden: true}).map(heading => heading.textContent)
};
