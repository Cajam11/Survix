document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('surveyFormContainer');
  if (!container) {
    alert('Chýba element pre formulár dotazníka!');
    return;
  }

  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) {
    alert('Nie ste prihlásený');
    window.location.href = 'index.html';
    return;
  }

  // Získať ID dotazníka z URL
  const params = new URLSearchParams(window.location.search);
  const surveyId = params.get('id');

  if (!surveyId) {
    container.innerHTML = '<p>Nezadaný ID dotazníka.</p>';
    return;
  }

  try {
    const res = await fetch(`/api/surveys/${surveyId}`);
    if (!res.ok) throw new Error('Nepodarilo sa načítať dotazník');

    const survey = await res.json();

    if (!survey || !survey.questions) {
      throw new Error('Dotazník nebol nájdený alebo nemá otázky');
    }

    renderSurvey(survey);

  } catch (error) {
    container.innerHTML = `<p class="error">Chyba: ${error.message}</p>`;
  }

  function renderSurvey(survey) {
    let html = `<h1>${survey.title}</h1><form id="surveyForm">`;

    survey.questions.forEach((q, i) => {
      html += `<div class="question-block">`;
      html += `<label for="q${i}">${q.text}${q.required ? ' <span class="required-label">* Povinná otázka</span>' : ''}</label><br/>`;

      switch (q.type) {
        case 'text':
          html += `<input type="text" id="q${i}" name="q${i}" ${q.required ? 'required' : ''} />`;
          break;

        case 'radio':
          if (q.options && q.options.length > 0) {
            q.options.forEach(opt => {
              html += `
                <label>
                  <input type="radio" name="q${i}" value="${opt}" ${q.required ? 'required' : ''} />
                  ${opt}
                </label><br/>`;
            });
          }
          break;

        case 'checkbox':
          if (q.options && q.options.length > 0) {
            q.options.forEach(opt => {
              html += `
                <label>
                  <input type="checkbox" name="q${i}" value="${opt}" />
                  ${opt}
                </label><br/>`;
            });
          }
          break;

        default:
          html += `<input type="text" id="q${i}" name="q${i}" ${q.required ? 'required' : ''} />`;
      }

      html += `</div>`;
    });

    html += `<button type="submit">Odoslať</button></form>`;

    container.innerHTML = html;

    document.getElementById('surveyForm').addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(e.target);
      const answers = [];

      // Generate unique answer ID (make sure it's a valid BIGINT)
      const answerId = Date.now();

      for (let i = 0; i < survey.questions.length; i++) {
        const q = survey.questions[i];
        let answerValue;

        if (q.type === 'checkbox') {
          const values = formData.getAll(`q${i}`);
          answerValue = values.length > 0 ? values : [];
        } else if (q.type === 'radio') {
          answerValue = formData.get(`q${i}`) || '';
        } else {
          // For 'text' type
          answerValue = formData.get(`q${i}`)?.trim() || '';
        }

        // Check required fields
        if (q.required) {
          if (q.type === 'checkbox' && (!answerValue || answerValue.length === 0)) {
            alert(`Otázka "${q.text}" je povinná!`);
            return;
          } else if (q.type !== 'checkbox' && (!answerValue || answerValue === '')) {
            alert(`Otázka "${q.text}" je povinná!`);
            return;
          }
        }

        // Format answer according to server expectations
        answers.push({
          question_index: i,
          answer_text: answerValue
        });
      }

      console.log('Sending data:', {
        userEmail: user.email,
        answers: answers,
        answerId: answerId
      });

      try {
        const response = await fetch(`/api/surveys/${survey.id}/answers`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userEmail: user.email,
            answers: answers,
            answerId: answerId
          }),
        });

        console.log('Response status:', response.status);
        
        if (!response.ok) {
          const err = await response.json();
          console.error('Server error:', err);
          throw new Error(err.error || 'Chyba pri odosielaní odpovedí');
        }

        const result = await response.json();
        console.log('Success:', result);

        container.innerHTML = `<p>Ďakujeme za vyplnenie dotazníka!</p>`;

        // Po 2 sekundách presmeruj používateľa
        setTimeout(() => {
          window.location.href = 'survey.html';
        }, 2000);

      } catch (error) {
        alert('Chyba: ' + error.message);
      }
    });
  }
});