document.querySelectorAll('.course-quiz').forEach(form => {
  const questions = [...form.querySelectorAll('.quiz-question')];
  const score = form.querySelector('.quiz-score');

  function clearFeedback() {
    score.textContent = '';
    questions.forEach(question => {
      question.querySelector('.quiz-feedback').hidden = true;
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    let points = 0;

    questions.forEach(question => {
      const correct = question.dataset.correct;
      const selected = question.querySelector('input:checked');
      const answer = question.querySelector(`input[value="${correct}"] + span`).textContent;
      const feedback = question.querySelector('.quiz-feedback');
      const isCorrect = selected.value === correct;

      points += Number(isCorrect);
      feedback.textContent = isCorrect ? '答對了。' : `正確答案：${answer}`;
      feedback.hidden = false;
    });

    score.textContent = `答對 ${points}／${questions.length} 題。`;
  });

  form.addEventListener('change', clearFeedback);
  form.addEventListener('reset', clearFeedback);
});
