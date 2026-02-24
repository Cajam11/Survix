const user = JSON.parse(localStorage.getItem('user'));
if (!user || user.role !== 'admin') {
  // Vytvoríme kontajner pre hlášku
  const warningContainer = document.createElement('div');
  warningContainer.style.border = '2px solid black';
  warningContainer.style.padding = '20px';
  warningContainer.style.backgroundColor = 'black';
  warningContainer.style.color = 'white';
  warningContainer.style.fontSize = '24px';
  warningContainer.style.textAlign = 'center';
  warningContainer.style.margin = '20vh auto';
  warningContainer.style.width = 'fit-content';
  warningContainer.style.borderRadius = '30px';
  warningContainer.textContent = 'Nie si admin!!!';

  // Vymažeme obsah stránky a zobrazíme hlášku
  document.body.innerHTML = '';
  document.body.appendChild(warningContainer);

  // Po 2 sekundách presmerujeme na index stránku
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 2000);
}

const surveysTableBody = document.querySelector('#surveysTable tbody');
const newSurveyForm = document.getElementById('newSurveyForm');
const newSurveyTitle = document.getElementById('newSurveyTitle');
const newQuestionsContainer = document.getElementById('newQuestionsContainer');
const addQuestionBtn = document.getElementById('addQuestionBtn');

const editSurveySection = document.getElementById('editSurveySection');
const editSurveyForm = document.getElementById('editSurveyForm');
const editSurveyTitle = document.getElementById('editSurveyTitle');
const editQuestionsContainer = document.getElementById('editQuestionsContainer');
const editAddQuestionBtn = document.getElementById('editAddQuestionBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

let surveys = [];
let editingSurveyId = null;

function createQuestionInput(question = {}) {
  const div = document.createElement('div');
  div.className = 'question-input';

  const inputText = document.createElement('input');
  inputText.type = 'text';
  inputText.placeholder = 'Text otázky';
  inputText.required = true;
  inputText.value = question.text || '';
  div.appendChild(inputText);

  const selectType = document.createElement('select');
  ['text', 'checkbox', 'radio'].forEach(type => {
    const option = document.createElement('option');
    option.value = type;
    option.textContent = type.charAt(0).toUpperCase() + type.slice(1);
    if ((question.type || 'text') === type) option.selected = true;
    selectType.appendChild(option);
  });
  div.appendChild(selectType);

  const optionsContainer = document.createElement('div');
  optionsContainer.style.marginTop = '6px';
  div.appendChild(optionsContainer);

  function renderOptions() {
    optionsContainer.innerHTML = '';
    if (selectType.value === 'checkbox' || selectType.value === 'radio') {
      if (!question.options) question.options = [];
      question.options.forEach((opt, idx) => {
        const optDiv = document.createElement('div');
        optDiv.style.display = 'flex';
        optDiv.style.marginBottom = '4px';

        const optInput = document.createElement('input');
        optInput.type = 'text';
        optInput.value = opt;
        optInput.required = true;
        optInput.placeholder = 'Možnosť';
        optInput.style.flex = '1';
        optInput.oninput = () => {
          question.options[idx] = optInput.value;
        };
        optDiv.appendChild(optInput);

        const removeOptBtn = document.createElement('button');
        removeOptBtn.type = 'button';
        removeOptBtn.textContent = 'X';
        removeOptBtn.style.marginLeft = '6px';
        removeOptBtn.className = 'removeOptionBtn';
        removeOptBtn.onclick = () => {
          question.options.splice(idx, 1);
          renderOptions();
        };
        optDiv.appendChild(removeOptBtn);

        optionsContainer.appendChild(optDiv);
      });

      const addOptBtn = document.createElement('button');
      addOptBtn.type = 'button';
      addOptBtn.textContent = 'Pridať možnosť';
      addOptBtn.className = 'addOptionBtn btn';
      addOptBtn.onclick = () => {
        question.options.push('');
        renderOptions();
      };
      optionsContainer.appendChild(addOptBtn);
      optionsContainer.style.display = 'block';
    } else {
      optionsContainer.style.display = 'none';
      question.options = [];
    }
  }

  renderOptions();

  selectType.onchange = () => {
    question.type = selectType.value;
    renderOptions();
  };

  const requiredLabel = document.createElement('label');
  requiredLabel.style.marginLeft = '10px';
  requiredLabel.style.userSelect = 'none';
  const requiredCheckbox = document.createElement('input');
  requiredCheckbox.type = 'checkbox';
  requiredCheckbox.checked = question.required || false;
  requiredCheckbox.onchange = () => {
    question.required = requiredCheckbox.checked;
  };
  requiredLabel.appendChild(requiredCheckbox);
  requiredLabel.appendChild(document.createTextNode(' Povinná'));
  div.appendChild(requiredLabel);

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.textContent = 'X';
  removeBtn.style.marginLeft = '10px';
  removeBtn.className = 'removeQuestionBtn';
  removeBtn.onclick = () => div.remove();
  div.appendChild(removeBtn);

  div.getQuestionData = () => ({
    text: inputText.value.trim(),
    type: selectType.value,
    required: requiredCheckbox.checked,
    options: (selectType.value === 'checkbox' || selectType.value === 'radio')
      ? (question.options || []).filter(opt => opt.trim() !== '')
      : [],
  });

  return div;
}

async function loadSurveys() {
  try {
    const res = await fetch('/api/surveys');
    if (!res.ok) {
      alert('Nepodarilo sa načítať dotazníky');
      return;
    }
    surveys = await res.json();
    
    // Load full survey details with questions for each survey
    for (let i = 0; i < surveys.length; i++) {
      try {
        const detailRes = await fetch(`/api/surveys/${surveys[i].id}`);
        if (detailRes.ok) {
          const fullSurvey = await detailRes.json();
          surveys[i] = fullSurvey;
        } else {
          // If we can't get details, at least set empty questions array
          surveys[i].questions = [];
        }
      } catch (error) {
        console.error(`Error loading survey ${surveys[i].id}:`, error);
        surveys[i].questions = [];
      }
    }
    
    renderSurveys();
  } catch (error) {
    console.error('Error loading surveys:', error);
    alert('Chyba pri načítaní dotazníkov');
  }
}

function renderSurveys() {
  surveysTableBody.innerHTML = '';
  surveys.forEach(survey => {
    const tr = document.createElement('tr');

    const tdTitle = document.createElement('td');
    tdTitle.textContent = survey.title;
    tr.appendChild(tdTitle);

    const tdCount = document.createElement('td');
    tdCount.textContent = survey.questions ? survey.questions.length : 0;
    tr.appendChild(tdCount);

    const tdActions = document.createElement('td');

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Upraviť';
    editBtn.className = 'btn';
    editBtn.onclick = () => startEditSurvey(survey.id);
    tdActions.appendChild(editBtn);

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Vymazať';
    deleteBtn.className = 'deleteBtn';
    deleteBtn.onclick = () => deleteSurvey(survey.id);
    tdActions.appendChild(deleteBtn);

    const answersBtn = document.createElement('button');
    answersBtn.textContent = 'Odpovede';
    answersBtn.className = 'btn';
    answersBtn.onclick = () => {
      window.location.href = `answers.html?id=${survey.id}`;
    };
    tdActions.appendChild(answersBtn);

    tr.appendChild(tdActions);
    surveysTableBody.appendChild(tr);
  });
}

addQuestionBtn.classList.add('btn');
addQuestionBtn.onclick = () => {
  const questionInput = createQuestionInput();
  newQuestionsContainer.appendChild(questionInput);
};

newSurveyForm.onsubmit = async (e) => {
  e.preventDefault();

  const title = newSurveyTitle.value.trim();
  const questions = Array.from(newQuestionsContainer.querySelectorAll('.question-input'))
    .map(div => div.getQuestionData())
    .filter(q => q.text.length > 0);

  if (!title || questions.length === 0) {
    alert('Zadaj názov dotazníka a aspoň jednu otázku.');
    return;
  }

  // Generate a unique ID for the survey
  const id = Date.now();

  try {
    const res = await fetch('/api/surveys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title, questions }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      alert(`Chyba pri ukladaní dotazníka: ${errorData.error || 'Neznáma chyba'}`);
      return;
    }

    // Reload surveys to get the updated list
    await loadSurveys();
    
    // Clear form
    newSurveyTitle.value = '';
    newQuestionsContainer.innerHTML = '';
    
    alert('Dotazník bol úspešne vytvorený!');
  } catch (error) {
    console.error('Error creating survey:', error);
    alert('Chyba pri ukladaní dotazníka');
  }
};

function startEditSurvey(id) {
  editingSurveyId = id;
  const survey = surveys.find(s => s.id == id); // Use == for type flexibility
  if (!survey) return alert('Dotazník neexistuje');

  editSurveyTitle.value = survey.title;
  editQuestionsContainer.innerHTML = '';

  if (survey.questions && survey.questions.length > 0) {
    survey.questions.forEach(q => {
      const questionInput = createQuestionInput(q);
      editQuestionsContainer.appendChild(questionInput);
    });
  }

  editSurveySection.style.display = 'block';
  newSurveyForm.style.display = 'none';
}

cancelEditBtn.classList.add('btn');
cancelEditBtn.onclick = () => {
  editingSurveyId = null;
  editSurveySection.style.display = 'none';
  newSurveyForm.style.display = 'block';
};

editAddQuestionBtn.classList.add('btn');
editAddQuestionBtn.onclick = () => {
  const questionInput = createQuestionInput();
  editQuestionsContainer.appendChild(questionInput);
};

editSurveyForm.onsubmit = async (e) => {
  e.preventDefault();
  if (!editingSurveyId) return;

  const title = editSurveyTitle.value.trim();
  const questions = Array.from(editQuestionsContainer.querySelectorAll('.question-input'))
    .map(div => div.getQuestionData())
    .filter(q => q.text.length > 0);

  if (!title || questions.length === 0) {
    alert('Zadaj názov dotazníka a aspoň jednu otázku.');
    return;
  }

  try {
    const res = await fetch(`/api/surveys/${editingSurveyId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, questions }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      alert(`Chyba pri ukladaní úprav: ${errorData.error || 'Neznáma chyba'}`);
      return;
    }

    // Reload surveys to get the updated list
    await loadSurveys();
    
    editingSurveyId = null;
    editSurveySection.style.display = 'none';
    newSurveyForm.style.display = 'block';
    
    alert('Dotazník bol úspešne aktualizovaný!');
  } catch (error) {
    console.error('Error updating survey:', error);
    alert('Chyba pri ukladaní úprav');
  }
};

async function deleteSurvey(id) {
  if (!confirm('Naozaj chceš vymazať tento dotazník?')) return;
  
  try {
    const res = await fetch(`/api/surveys/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      alert(`Chyba pri mazaní dotazníka: ${errorData.error || 'Neznáma chyba'}`);
      return;
    }
    
    surveys = surveys.filter(s => s.id != id); // Use != for type flexibility
    renderSurveys();
    alert('Dotazník bol vymazaný!');
  } catch (error) {
    console.error('Error deleting survey:', error);
    alert('Chyba pri mazaní dotazníka');
  }
}

// Logout functionality
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.classList.add('btn');
  logoutBtn.onclick = () => {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  };
}

// Load surveys when page loads
loadSurveys();