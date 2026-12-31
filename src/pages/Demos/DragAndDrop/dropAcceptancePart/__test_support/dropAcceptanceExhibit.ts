import {dragExhibit} from '../../__test_support/dragExhibit';

const {resultLine, announcesLine, ...exhibit} = dragExhibit<'refuse the drop' | 'accept the drop',
  'The drop handler:' | 'On an iPhone:'>({
  part: 'Where it may land',
  exhibit: 'The list that takes a drop',
  verdict: 'what letting go does',
  how: 'how the browser treats the drop'
});

export const dropAcceptanceExhibit = {
  ...exhibit,
  announcesHandlerResult: () => announcesLine('The drop handler:'),
  handlerResult: () => resultLine('The drop handler:'),
  iPhoneResult: () => resultLine('On an iPhone:')
};
