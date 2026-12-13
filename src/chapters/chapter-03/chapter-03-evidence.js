export function proofEvidence(progress) {
  return {quizCompleted:progress.completed.includes('chapter-01-quiz'),arcadeCompleted:progress.completed.includes('chapter-02-game')};
}
