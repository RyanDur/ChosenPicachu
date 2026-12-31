import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {artGalleryPage} from '@pages/Gallery/__test_support';

test('the settings button names the gallery while no museum is chosen', () => {
  const Boom = () => {
    throw new Error('boom');
  };
  render(<TestApp at={Paths.artGallery}><Boom/></TestApp>, {onCaughtError: () => undefined});

  expect(artGalleryPage.settingsButton()).toHaveAccessibleName('Gallery settings: the gallery');
});
