import {popoverInvokers} from '../popoverInvokers';

const aPopover = (id = 'the-popover'): HTMLElement => {
  const popover = document.createElement('section');
  popover.setAttribute('popover', 'manual');
  popover.id = id;
  document.body.append(popover);
  return popover;
};

const aButtonWith = (attributes: Readonly<Record<string, string>>): HTMLButtonElement => {
  const button = document.createElement('button');
  button.setAttribute('type', 'button');
  Object.entries(attributes).forEach(([name, value]) => button.setAttribute(name, value));
  document.body.append(button);
  return button;
};

const togglesHeard = (popover: HTMLElement): string[] => {
  const heard: string[] = [];
  popover.addEventListener('toggle', event => {
    if (event instanceof ToggleEvent) heard.push(`${event.oldState} to ${event.newState}`);
  });
  return heard;
};

const togglesSoFarAreSent = async (): Promise<void> => {
  const later = aPopover('the-later-popover');
  const sent = new Promise(resolve => later.addEventListener('toggle', resolve));
  later.showPopover();
  await sent;
};

const beforeTogglesHeard = (popover: HTMLElement): string[] => {
  const heard: string[] = [];
  popover.addEventListener('beforetoggle', event => {
    if (event instanceof ToggleEvent) heard.push(`${event.newState}, open then: ${popover.matches(':popover-open')}`);
  });
  return heard;
};

describe('a popover in the test page', () => {
  afterEach(() => document.body.replaceChildren());

  test('should match popover-open once shown', () => {
    const popover = aPopover();

    popover.showPopover();

    expect(popover.matches(':popover-open')).toBe(true);
  });

  test('should not match popover-open once hidden', () => {
    const popover = aPopover();
    popover.showPopover();
    expect(popover.matches(':popover-open')).toBe(true);

    popover.hidePopover();

    expect(popover.matches(':popover-open')).toBe(false);
  });

  test('should be visible once shown, after it was found hidden', () => {
    const popover = aPopover();
    expect(popover).not.toBeVisible();

    popover.showPopover();

    expect(popover).toBeVisible();
  });

  test('should be hidden once hidden, after it was found visible', () => {
    const popover = aPopover();
    popover.showPopover();
    expect(popover).toBeVisible();

    popover.hidePopover();

    expect(popover).not.toBeVisible();
  });

  test('should refuse to show an element that is not a popover', () => {
    const plain = document.createElement('section');
    document.body.append(plain);

    expect(() => plain.showPopover()).toThrow(expect.objectContaining({name: 'NotSupportedError'}));
  });

  test('should refuse to show a popover that is not in the page', () => {
    const popover = document.createElement('section');
    popover.setAttribute('popover', 'manual');

    expect(() => popover.showPopover()).toThrow(expect.objectContaining({name: 'InvalidStateError'}));
  });

  test('should refuse to hide an element that is not a popover', () => {
    const plain = document.createElement('section');
    document.body.append(plain);

    expect(() => plain.hidePopover()).toThrow(expect.objectContaining({name: 'NotSupportedError'}));
  });

  test('should be shown when toggled to open', () => {
    const popover = aPopover();

    popover.togglePopover(true);

    expect(popover.matches(':popover-open')).toBe(true);
  });

  test('should stay shown when toggled to open again', () => {
    const popover = aPopover();
    popover.showPopover();

    popover.togglePopover(true);

    expect(popover.matches(':popover-open')).toBe(true);
  });

  test('should be hidden when toggled to closed', () => {
    const popover = aPopover();
    popover.showPopover();
    expect(popover.matches(':popover-open')).toBe(true);

    popover.togglePopover(false);

    expect(popover.matches(':popover-open')).toBe(false);
  });

  test('should stay hidden when toggled to closed again', () => {
    const popover = aPopover();

    popover.togglePopover(false);

    expect(popover.matches(':popover-open')).toBe(false);
  });

  test('should refuse to toggle an element that is not a popover', () => {
    const plain = document.createElement('section');
    document.body.append(plain);

    expect(() => plain.togglePopover(true)).toThrow(expect.objectContaining({name: 'NotSupportedError'}));
  });

  test('should refuse to toggle a popover that is not in the page, even to closed', () => {
    const popover = document.createElement('section');
    popover.setAttribute('popover', 'manual');

    expect(() => popover.togglePopover(false)).toThrow(expect.objectContaining({name: 'InvalidStateError'}));
  });

  test('should be hidden by a button that commands it to hide', async () => {
    const popover = aPopover();
    popover.showPopover();
    expect(popover.matches(':popover-open')).toBe(true);

    await popoverInvokers.presses(aButtonWith({commandfor: 'the-popover', command: 'hide-popover'}));

    expect(popover.matches(':popover-open')).toBe(false);
  });

  test('should be shown by a button that names it as the popover it targets', async () => {
    const popover = aPopover();

    await popoverInvokers.presses(aButtonWith({popovertarget: 'the-popover'}));

    expect(popover.matches(':popover-open')).toBe(true);
  });

  test('should be shown by a button whose action for it is not one a popover knows', async () => {
    const popover = aPopover();

    await popoverInvokers.presses(aButtonWith({popovertarget: 'the-popover', popovertargetaction: 'unfold'}));

    expect(popover.matches(':popover-open')).toBe(true);
  });

  test('should be shown by a submit button outside any form that targets it', async () => {
    const popover = aPopover();

    await popoverInvokers.presses(aButtonWith({type: 'submit', popovertarget: 'the-popover'}));

    expect(popover.matches(':popover-open')).toBe(true);
  });

  test('should be shown by a reset button inside a form that targets it', async () => {
    const popover = aPopover();
    const form = document.createElement('form');
    const reset = aButtonWith({type: 'reset', popovertarget: 'the-popover'});
    form.append(reset);
    document.body.append(form);

    await popoverInvokers.presses(reset);

    expect(popover.matches(':popover-open')).toBe(true);
  });

  test('should stay hidden when its id and the one the button targets are both empty', async () => {
    const popover = aPopover();
    popover.id = '';

    await popoverInvokers.presses(aButtonWith({popovertarget: ''}));

    expect(popover.matches(':popover-open')).toBe(false);
  });

  test('should be hidden again by a second press of the button that targets it', async () => {
    const popover = aPopover();
    const opener = aButtonWith({popovertarget: 'the-popover'});
    await popoverInvokers.presses(opener);
    expect(popover.matches(':popover-open')).toBe(true);

    await popoverInvokers.presses(opener);

    expect(popover.matches(':popover-open')).toBe(false);
  });

  test('should tell of its hiding in a toggle event after the hiding', async () => {
    const popover = aPopover();
    popover.showPopover();
    await togglesSoFarAreSent();
    const heard = togglesHeard(popover);

    popover.hidePopover();
    expect(heard).toEqual([]);
    await togglesSoFarAreSent();

    expect(heard).toEqual(['open to closed']);
  });

  test('should tell of a showing and a hiding in the same task in one toggle event', async () => {
    const popover = aPopover();
    const heard = togglesHeard(popover);

    popover.showPopover();
    popover.hidePopover();
    await togglesSoFarAreSent();

    expect(heard).toEqual(['closed to closed']);
  });

  test('should send no toggle event when hidden while already hidden', async () => {
    const popover = aPopover();
    const heard = togglesHeard(popover);

    popover.hidePopover();
    await togglesSoFarAreSent();

    expect(heard).toEqual([]);
  });

  test('should tell of its showing in a beforetoggle event before it shows', () => {
    const popover = aPopover();
    const heard = beforeTogglesHeard(popover);

    popover.showPopover();

    expect(heard).toEqual(['open, open then: false']);
  });

  test('should tell of its hiding in a beforetoggle event before it hides', () => {
    const popover = aPopover();
    popover.showPopover();
    const heard = beforeTogglesHeard(popover);

    popover.hidePopover();

    expect(heard).toEqual(['closed, open then: true']);
  });

  test('should stay hidden when its beforetoggle event cancels the showing', () => {
    const popover = aPopover();
    popover.addEventListener('beforetoggle', event => event.preventDefault());

    popover.showPopover();

    expect(popover.matches(':popover-open')).toBe(false);
  });
});

test('a dialog outside the page is closed by a button beside it that commands it to close', async () => {
  const dialog = document.createElement('dialog');
  dialog.id = 'the-dialog';
  dialog.setAttribute('open', '');
  const closer = aButtonWith({commandfor: 'the-dialog', command: 'close'});
  document.createElement('section').append(dialog, closer);

  await popoverInvokers.presses(closer);

  expect(dialog.open).toBe(false);
});
