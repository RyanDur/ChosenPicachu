import {useContext} from 'react';
import {NextAnswerContext} from './nextAnswerContext';

export const useNextAnswer = () => useContext(NextAnswerContext);
