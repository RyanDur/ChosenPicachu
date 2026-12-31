import {useContext} from 'react';
import {DeskReportContext} from './deskReportContext';
import {deskReportWords} from './deskReportWords';

export const useDeskReport = () => {
  const {news, reported} = useContext(DeskReportContext);
  return {said: news.map(deskReportWords.of).orElse(''), reported};
};
