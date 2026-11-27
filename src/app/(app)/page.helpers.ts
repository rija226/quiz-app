export const quizSentence = (days: number) =>
  days === 0
    ? 'Večeras je kviz. Zadnji krug ponavljanja?'
    : `Do srijede još ${days} ${days === 1 ? 'dan' : 'dana'}. Taman za jedan dobar niz.`;

/** Rough round length at about 20 seconds per question. */
export const roundMinutes = (questions: number) => Math.max(1, Math.round((questions * 20) / 60));
