import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {render} from '@testing-library/react';
import {Image, pictureSizes} from '@pages/Gallery/Image';
import {Paths} from '@navigation';
import {aPiece} from '@pages/Gallery/__test_support/fixtures';
import {image} from '@pages/Gallery/Image/__test_support';

describe('the image', () => {
  const {id, title, altText: alt, picture} = aPiece();
  const sizes = pictureSizes.inTheGallery;
  const itsPiece = `${Paths.artGallery}${id}`;
  const shownImage = image({title, alt});

  test('shows a loading sign while the picture is on its way', () => {
    render(<TestApp at={Paths.artGallery}><Image src={picture?.src} sizes={sizes} alt={alt} title={title}/></TestApp>);

    expect(shownImage.loading()).toBeInTheDocument();
    expect(shownImage.standInIfAny()).not.toBeInTheDocument();
  });

  test('a picture given an address opens it, and keeps the reader’s choices', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-page=3&gallery-tab=louvre`}>
      <Image src={picture?.src} sizes={sizes} alt={alt} title={title} to={itsPiece}/>
    </TestApp>);

    await shownImage.open();

    expect(appAddress.shown()).toBe(`${itsPiece}?gallery-page=3&gallery-tab=louvre`);
  });

  test('a picture given no address is no link', () => {
    render(<TestApp at={Paths.artGallery}><Image src={picture?.src} sizes={sizes} alt={alt} title={title}/></TestApp>);

    expect(shownImage.picture()).toBeInTheDocument();
    expect(shownImage.linkIfAny()).not.toBeInTheDocument();
  });

  test('shows a stand-in, with no link, when there is no picture', () => {
    render(<TestApp at={Paths.artGallery}><Image sizes={sizes} alt={alt} title={title} to={itsPiece}/></TestApp>);

    expect(shownImage.nothingToShow()).toBeInTheDocument();
    expect(shownImage.loadingIfAny()).not.toBeInTheDocument();
    expect(shownImage.linkIfAny()).not.toBeInTheDocument();
  });
});
