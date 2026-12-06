import {useLocation} from 'react-router';
import {FC} from 'react';
import {useGallery} from '@pages/Gallery/Context';
import {pages} from '@pages/Gallery/pages';
import {limits} from '@pages/Gallery/limits';
import './GalleryNav.css';
import {CarriedLink} from '@navigation/carried-link';

type Props = {
  id?: string;
};

export const GalleryNav: FC<Props> = ({id}) => {
  const {pagination, 'gallery-page': page, searchFromShown} = useGallery();
  const location = useLocation();
  const path = location.pathname;
  const currentPage = page;
  const lastPage = pages.last(pagination).orElse(currentPage);

  const hasNextPage = currentPage < lastPage;
  const nextPage = hasNextPage ? currentPage + 1 : currentPage;
  const hasPrevPage = currentPage > limits.firstPage;
  const prevPage = hasPrevPage ? Math.min(currentPage - 1, lastPage) : currentPage;

  return <nav className="pagination backdrop field-before field-after" aria-label="pagination" id={id}>
    {hasPrevPage && <>
      <CarriedLink to={`${path}${searchFromShown({'gallery-page': limits.firstPage})}`}
        className="page first field attentive bold">
        <span className="off-screen-on-a-phone">first page</span>
      </CarriedLink> <CarriedLink to={`${path}${searchFromShown({'gallery-page': prevPage})}`}
        className="page prev field attentive bold">
        <span className="off-screen-on-a-phone">previous page</span>
      </CarriedLink> </>}
    {pages.last(pagination).map(totalPages =>
      <output className="info field" key="count">
        Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
      </output>).orNull()}
    {hasNextPage && <>
      {' '}<CarriedLink to={`${path}${searchFromShown({'gallery-page': nextPage})}`}
        className="page next field attentive bold">
        <span className="off-screen-on-a-phone">next page</span>
      </CarriedLink> <CarriedLink to={`${path}${searchFromShown({'gallery-page': lastPage})}`}
        className="page last field attentive bold">
        <span className="off-screen-on-a-phone">last page</span>
      </CarriedLink>
    </>}
  </nav>;
};
