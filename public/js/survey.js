document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('surveyList');
    const user = JSON.parse(localStorage.getItem('user'));
    const userDisplay = document.getElementById('username');
  
    if (!user) {
      alert('Nie ste prihlásený');
      window.location.href = 'index.html';
      return;
    }

    userDisplay.textContent = user.username || 'Používateľ';
  
    try {
      const res = await fetch(`/api/surveys-with-status?email=${encodeURIComponent(user.email)}`);
      if (!res.ok) throw new Error('Nepodarilo sa načítať dotazníky');
  
      const { surveys, completed } = await res.json();
  
      if (surveys.length === 0) {
        container.innerHTML = '<p>Žiadne dotazníky nie sú dostupné.</p>';
        return;
      }
  
      surveys.forEach(survey => {
        const card = document.createElement('div');
        card.classList.add('card');
  
        const isFilled = completed.includes(survey.id);
        if (isFilled) {
          card.classList.add('filled'); // napr. definuj v CSS sivý štýl a neklikateľnosť
        } else {
          card.style.cursor = 'pointer';
          card.addEventListener('click', () => {
            window.location.href = `survey_fill.html?id=${survey.id}`;
          });
        }
  
        card.innerHTML = `
          <h2>${survey.title}</h2>
          <p>Počet otázok: ${survey.questions.length}</p>
          <p class="status">${isFilled ? 'Vyplnený' : 'Nevyplnený'}</p>
        `;
        container.appendChild(card);
      });
  
    } catch (error) {
      container.innerHTML = `<p class="error">Chyba: ${error.message}</p>`;
    }
  });

function logout() {
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}
  