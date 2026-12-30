import {Picture} from '@components/museums/answers';
import {environment} from '@transport';

const aicWall: readonly Picture[] = [
  {
    src: `${environment.aicPictures}/park/full/800,/0/default.jpg`,
    srcSet: `${environment.aicPictures}/park/full/400,/0/default.jpg 400w, `
      + `${environment.aicPictures}/park/full/800,/0/default.jpg 800w, `
      + `${environment.aicPictures}/park/full/1200,/0/default.jpg 1200w`
  },
  {
    src: `${environment.aicPictures}/pastel/full/800,/0/default.jpg`,
    srcSet: `${environment.aicPictures}/pastel/full/400,/0/default.jpg 400w, `
      + `${environment.aicPictures}/pastel/full/800,/0/default.jpg 800w, `
      + `${environment.aicPictures}/pastel/full/1200,/0/default.jpg 1200w`
  },
  {
    src: `${environment.aicPictures}/oranges/full/800,/0/default.jpg`,
    srcSet: `${environment.aicPictures}/oranges/full/400,/0/default.jpg 400w, `
      + `${environment.aicPictures}/oranges/full/800,/0/default.jpg 800w, `
      + `${environment.aicPictures}/oranges/full/1200,/0/default.jpg 1200w`
  },
  {
    src: `${environment.aicPictures}/woodblock/full/800,/0/default.jpg`,
    srcSet: `${environment.aicPictures}/woodblock/full/400,/0/default.jpg 400w, `
      + `${environment.aicPictures}/woodblock/full/800,/0/default.jpg 800w, `
      + `${environment.aicPictures}/woodblock/full/1200,/0/default.jpg 1200w`
  },
  {
    src: `${environment.aicPictures}/dancers/full/800,/0/default.jpg`,
    srcSet: `${environment.aicPictures}/dancers/full/400,/0/default.jpg 400w, `
      + `${environment.aicPictures}/dancers/full/800,/0/default.jpg 800w, `
      + `${environment.aicPictures}/dancers/full/1200,/0/default.jpg 1200w`
  },
  {
    src: `${environment.aicPictures}/horse/full/800,/0/default.jpg`,
    srcSet: `${environment.aicPictures}/horse/full/400,/0/default.jpg 400w, `
      + `${environment.aicPictures}/horse/full/800,/0/default.jpg 800w, `
      + `${environment.aicPictures}/horse/full/1200,/0/default.jpg 1200w`
  },
  {
    src: `${environment.aicPictures}/bridge/full/800,/0/default.jpg`,
    srcSet: `${environment.aicPictures}/bridge/full/400,/0/default.jpg 400w, `
      + `${environment.aicPictures}/bridge/full/800,/0/default.jpg 800w, `
      + `${environment.aicPictures}/bridge/full/1200,/0/default.jpg 1200w`
  },
  {
    src: `${environment.aicPictures}/street/full/800,/0/default.jpg`,
    srcSet: `${environment.aicPictures}/street/full/400,/0/default.jpg 400w, `
      + `${environment.aicPictures}/street/full/800,/0/default.jpg 800w, `
      + `${environment.aicPictures}/street/full/1200,/0/default.jpg 1200w`
  }
];

const aicPiece: Picture = {
  src: `${environment.aicPictures}/lighthouse/full/843,/0/default.jpg`,
  srcSet: `${environment.aicPictures}/lighthouse/full/400,/0/default.jpg 400w, `
    + `${environment.aicPictures}/lighthouse/full/800,/0/default.jpg 800w, `
    + `${environment.aicPictures}/lighthouse/full/1200,/0/default.jpg 1200w`
};

const clevelandWall: readonly Picture[] = [
  {
    src: 'https://cleveland.test/1000/web.jpg',
    srcSet: 'https://cleveland.test/1000/web.jpg 630w, https://cleveland.test/1000/print.jpg 2398w'
  },
  {
    src: 'https://cleveland.test/1001/web.jpg',
    srcSet: 'https://cleveland.test/1001/web.jpg 630w, https://cleveland.test/1001/print.jpg 2398w'
  },
  {
    src: 'https://cleveland.test/1002/web.jpg',
    srcSet: 'https://cleveland.test/1002/web.jpg 630w, https://cleveland.test/1002/print.jpg 2398w'
  },
  {
    src: 'https://cleveland.test/1003/web.jpg',
    srcSet: 'https://cleveland.test/1003/web.jpg 630w, https://cleveland.test/1003/print.jpg 2398w'
  },
  {
    src: 'https://cleveland.test/1004/web.jpg',
    srcSet: 'https://cleveland.test/1004/web.jpg 630w, https://cleveland.test/1004/print.jpg 2398w'
  },
  {
    src: 'https://cleveland.test/1005/web.jpg',
    srcSet: 'https://cleveland.test/1005/web.jpg 630w, https://cleveland.test/1005/print.jpg 2398w'
  },
  {
    src: 'https://cleveland.test/1006/web.jpg',
    srcSet: 'https://cleveland.test/1006/web.jpg 630w, https://cleveland.test/1006/print.jpg 2398w'
  },
  {
    src: 'https://cleveland.test/1007/web.jpg',
    srcSet: 'https://cleveland.test/1007/web.jpg 630w, https://cleveland.test/1007/print.jpg 2398w'
  }
];

const clevelandPiece: Picture = {
  src: 'https://cleveland.test/94979/web.jpg',
  srcSet: 'https://cleveland.test/94979/web.jpg 600w'
};

const clevelandPrintOnly: Picture = {
  src: 'https://cleveland.test/94980/print.jpg',
  srcSet: 'https://cleveland.test/94980/print.jpg 2398w'
};

const vamWall: readonly Picture[] = [
  {
    src: 'https://framemark.vam.ac.uk/collections/teapot/full/!800,800/0/default.jpg',
    srcSet: 'https://framemark.vam.ac.uk/collections/teapot/full/!400,400/0/default.jpg 400w, '
      + 'https://framemark.vam.ac.uk/collections/teapot/full/!800,800/0/default.jpg 800w, '
      + 'https://framemark.vam.ac.uk/collections/teapot/full/!1200,1200/0/default.jpg 1200w'
  },
  {
    src: 'https://framemark.vam.ac.uk/collections/gate/full/!800,800/0/default.jpg',
    srcSet: 'https://framemark.vam.ac.uk/collections/gate/full/!400,400/0/default.jpg 400w, '
      + 'https://framemark.vam.ac.uk/collections/gate/full/!800,800/0/default.jpg 800w, '
      + 'https://framemark.vam.ac.uk/collections/gate/full/!1200,1200/0/default.jpg 1200w'
  },
  {
    src: 'https://framemark.vam.ac.uk/collections/teaService/full/!800,800/0/default.jpg',
    srcSet: 'https://framemark.vam.ac.uk/collections/teaService/full/!400,400/0/default.jpg 400w, '
      + 'https://framemark.vam.ac.uk/collections/teaService/full/!800,800/0/default.jpg 800w, '
      + 'https://framemark.vam.ac.uk/collections/teaService/full/!1200,1200/0/default.jpg 1200w'
  },
  {
    src: 'https://framemark.vam.ac.uk/collections/fan/full/!800,800/0/default.jpg',
    srcSet: 'https://framemark.vam.ac.uk/collections/fan/full/!400,400/0/default.jpg 400w, '
      + 'https://framemark.vam.ac.uk/collections/fan/full/!800,800/0/default.jpg 800w, '
      + 'https://framemark.vam.ac.uk/collections/fan/full/!1200,1200/0/default.jpg 1200w'
  },
  {
    src: 'https://framemark.vam.ac.uk/collections/coat/full/!800,800/0/default.jpg',
    srcSet: 'https://framemark.vam.ac.uk/collections/coat/full/!400,400/0/default.jpg 400w, '
      + 'https://framemark.vam.ac.uk/collections/coat/full/!800,800/0/default.jpg 800w, '
      + 'https://framemark.vam.ac.uk/collections/coat/full/!1200,1200/0/default.jpg 1200w'
  },
  {
    src: 'https://framemark.vam.ac.uk/collections/rose/full/!800,800/0/default.jpg',
    srcSet: 'https://framemark.vam.ac.uk/collections/rose/full/!400,400/0/default.jpg 400w, '
      + 'https://framemark.vam.ac.uk/collections/rose/full/!800,800/0/default.jpg 800w, '
      + 'https://framemark.vam.ac.uk/collections/rose/full/!1200,1200/0/default.jpg 1200w'
  },
  {
    src: 'https://framemark.vam.ac.uk/collections/fox/full/!800,800/0/default.jpg',
    srcSet: 'https://framemark.vam.ac.uk/collections/fox/full/!400,400/0/default.jpg 400w, '
      + 'https://framemark.vam.ac.uk/collections/fox/full/!800,800/0/default.jpg 800w, '
      + 'https://framemark.vam.ac.uk/collections/fox/full/!1200,1200/0/default.jpg 1200w'
  },
  {
    src: 'https://framemark.vam.ac.uk/collections/chart/full/!800,800/0/default.jpg',
    srcSet: 'https://framemark.vam.ac.uk/collections/chart/full/!400,400/0/default.jpg 400w, '
      + 'https://framemark.vam.ac.uk/collections/chart/full/!800,800/0/default.jpg 800w, '
      + 'https://framemark.vam.ac.uk/collections/chart/full/!1200,1200/0/default.jpg 1200w'
  }
];

const vamPiece: Picture = {src: `${environment.vamPictures}/sword/full/!2000,2000/0/default.jpg`};

export const museumPictures = {
  aic: {wall: aicWall, piece: aicPiece},
  cleveland: {wall: clevelandWall, piece: clevelandPiece, printOnly: clevelandPrintOnly},
  vam: {wall: vamWall, piece: vamPiece}
};
