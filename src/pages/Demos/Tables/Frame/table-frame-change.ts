type Assembled = {readonly type: 'assembled'; readonly frameMarkup: string};
type Loaded = {readonly type: 'loaded'; readonly frame: HTMLIFrameElement; readonly body: HTMLElement};
type Grown = {readonly type: 'grown'; readonly height: number};
type ChoicesApplied = {readonly type: 'choicesApplied'};
type GaveUpWaiting = {readonly type: 'gaveUpWaiting'; readonly body: HTMLElement};

export type TableFrameChange = Assembled | Loaded | Grown | ChoicesApplied | GaveUpWaiting;

export const tableFrameChange = {
  assembled: (frameMarkup: string): Assembled => ({type: 'assembled', frameMarkup}),
  loaded: (frame: HTMLIFrameElement, body: HTMLElement): Loaded => ({type: 'loaded', frame, body}),
  grown: (height: number): Grown => ({type: 'grown', height}),
  choicesApplied: (): ChoicesApplied => ({type: 'choicesApplied'}),
  gaveUpWaiting: (body: HTMLElement): GaveUpWaiting => ({type: 'gaveUpWaiting', body})
};
