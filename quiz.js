// Mac's Practice Quizzes — quiz engine
// Loads quizzes/<id>.json based on the ?id= query param, presents one
// question at a time, then shows score, per-topic breakdown, and a
// review of missed questions. On completion, if a results endpoint is
// configured in config.js, results are POSTed there (fire-and-forget).
(function () {
  var app = document.getElementById('app');
  var titleEl = document.getElementById('quiz-title');
  var subjectEl = document.getElementById('quiz-subject');

  function getQuizId() {
    var params = new URLSearchParams(window.location.search);
    return params.get('id') || '';
  }

  function showStatus(msg) {
    app.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'status';
    p.textContent = msg;
    app.appendChild(p);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  var quizId = getQuizId();
  if (!quizId) {
    titleEl.textContent = 'No quiz selected';
    showStatus('Pick a quiz from the home page to get started.');
    return;
  }

  fetch('quizzes/' + encodeURIComponent(quizId) + '.json', { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (quiz) { startQuiz(quiz); })
    .catch(function () {
      titleEl.textContent = 'Quiz not found';
      showStatus('Sorry — that quiz could not be loaded.');
    });

  function startQuiz(quiz) {
    var questions = quiz.questions || [];
    titleEl.textContent = quiz.title || 'Quiz';
    subjectEl.textContent = quiz.subject || '';
    document.title = (quiz.title || 'Quiz') + " — Mac's Practice Quizzes";

    if (!questions.length) {
      showStatus('This quiz has no questions yet.');
      return;
    }

    var current = 0;
    var answers = []; // answers[i] = chosen choice index for question i
    var answered = false;

    renderQuestion();

    function renderQuestion() {
      answered = false;
      var q = questions[current];
      app.innerHTML = '';

      app.appendChild(el('div', 'progress',
        'Question ' + (current + 1) + ' of ' + questions.length));

      var bar = el('div', 'bar');
      var fill = document.createElement('div');
      fill.style.width = Math.round((current / questions.length) * 100) + '%';
      bar.appendChild(fill);
      app.appendChild(bar);

      app.appendChild(el('div', 'question', q.question));

      var feedback = el('div', 'feedback');
      var nextBtn = el('button', 'btn', current === questions.length - 1 ? 'See my results' : 'Next question');
      nextBtn.hidden = true;
      nextBtn.addEventListener('click', function () {
        current++;
        if (current < questions.length) renderQuestion();
        else renderResults();
      });

      q.choices.forEach(function (choiceText, idx) {
        var btn = el('button', 'choice', choiceText);
        btn.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          answers[current] = idx;

          var buttons = app.querySelectorAll('.choice');
          buttons.forEach(function (b, bi) {
            b.disabled = true;
            if (bi === q.answerIndex) b.classList.add('correct');
          });
          if (idx === q.answerIndex) {
            btn.classList.add('selected');
            feedback.className = 'feedback show good';
            feedback.textContent = 'Correct! ' + (q.explanation || '');
          } else {
            btn.classList.add('wrong');
            feedback.className = 'feedback show bad';
            feedback.textContent = 'Not quite. The correct answer is: ' +
              q.choices[q.answerIndex] + (q.explanation ? ' — ' + q.explanation : '');
          }
          nextBtn.hidden = false;
        });
        app.appendChild(btn);
      });

      app.appendChild(feedback);
      app.appendChild(nextBtn);
    }

    function computeResults() {
      var score = 0;
      var perTopic = {};
      var missed = [];
      questions.forEach(function (q, i) {
        var topic = q.topic || 'General';
        if (!perTopic[topic]) perTopic[topic] = { correct: 0, total: 0 };
        perTopic[topic].total++;
        if (answers[i] === q.answerIndex) {
          score++;
          perTopic[topic].correct++;
        } else {
          missed.push({
            question: q.question,
            chosen: (answers[i] != null && q.choices[answers[i]] != null) ? q.choices[answers[i]] : '(no answer)',
            correct: q.choices[q.answerIndex],
            topic: topic,
            explanation: q.explanation || ''
          });
        }
      });
      return { score: score, total: questions.length, perTopic: perTopic, missed: missed };
    }

    function renderResults() {
      var results = computeResults();
      app.innerHTML = '';

      var wrap = el('div', 'results');
      wrap.appendChild(el('h2', null, 'All done!'));
      wrap.appendChild(el('div', 'score-big',
        'You got ' + results.score + ' out of ' + results.total));

      // Per-topic breakdown
      var topicPanel = el('div', 'panel');
      topicPanel.appendChild(el('h3', null, 'How you did by topic'));
      var ul = document.createElement('ul');
      Object.keys(results.perTopic).forEach(function (topic) {
        var t = results.perTopic[topic];
        var li = document.createElement('li');
        li.textContent = topic + ': ' + t.correct + ' / ' + t.total;
        ul.appendChild(li);
      });
      topicPanel.appendChild(ul);
      wrap.appendChild(topicPanel);

      // Missed questions review
      var reviewPanel = el('div', 'panel');
      if (results.missed.length === 0) {
        reviewPanel.appendChild(el('h3', null, 'Perfect score!'));
        reviewPanel.appendChild(el('p', null, 'You got every question right. Great work!'));
      } else {
        reviewPanel.appendChild(el('h3', null, 'Review what you missed'));
        results.missed.forEach(function (m) {
          var item = el('div', 'missed-item');
          item.appendChild(el('div', 'q', m.question));
          var yours = el('div', 'yours', 'Your answer: ' + m.chosen);
          item.appendChild(yours);
          var right = el('div', 'right', 'Correct answer: ' + m.correct);
          item.appendChild(right);
          if (m.explanation) item.appendChild(el('div', null, m.explanation));
          reviewPanel.appendChild(item);
        });
      }
      wrap.appendChild(reviewPanel);

      var back = el('a', 'btn', 'Back to all quizzes');
      back.href = 'index.html';
      wrap.appendChild(back);

      app.appendChild(wrap);

      reportResults(results);
    }

    function reportResults(results) {
      // Fire-and-forget: never block or delay showing the score.
      try {
        var cfg = window.MAC_PRACTICE_CONFIG || {};
        var endpoint = cfg.resultsEndpoint;
        if (!endpoint) return; // Not configured — skip silently.
        var payload = {
          quizId: quiz.id || quizId,
          quizTitle: quiz.title || '',
          dateISO: new Date().toISOString(),
          score: results.score,
          total: results.total,
          perTopic: results.perTopic,
          missed: results.missed.map(function (m) {
            return {
              question: m.question,
              chosen: m.chosen,
              correct: m.correct,
              topic: m.topic
            };
          })
        };
        fetch(endpoint, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        }).catch(function () { /* ignore — results reporting is best-effort */ });
      } catch (e) {
        /* ignore — results reporting must never break the quiz */
      }
    }
  }
})();
