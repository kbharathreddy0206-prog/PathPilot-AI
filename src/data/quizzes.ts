import { QuizQuestion } from '../types';
import { QUIZZES_PART_1 } from './quizzesPart1';
import { QUIZZES_PART_2 } from './quizzesPart2';

export const QUIZ_BANK: Record<string, QuizQuestion[]> = {
  ...QUIZZES_PART_1,
  ...QUIZZES_PART_2,
};

export function getQuizForRoadmap(roadmapId: string): QuizQuestion[] {
  return QUIZ_BANK[roadmapId] || QUIZ_BANK['python'];
}
