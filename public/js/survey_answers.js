// const surveyTitleDiv = document.getElementById('surveyTitle');
// const responsesContainer = document.getElementById('responsesContainer');

// const urlParams = new URLSearchParams(window.location.search);
// const surveyId = urlParams.get('id');

// if (!surveyId) {
//   surveyTitleDiv.textContent = 'Neplatný alebo chýbajúci parameter ID dotazníka v URL.';
// } else {
//   loadResponses();
// }

// async function loadResponses() {
//   try {
//     // Najprv získame dotazník, aby sme vedeli názov a otázky
//     const surveyRes = await fetch(`/api/surveys/${surveyId}`);
//     if (!surveyRes.ok) {
//       surveyTitleDiv.textContent = 'Dotazník nenájdený.';
//       return;
//     }
//     const survey = await surveyRes.json();
//     surveyTitleDiv.textContent = `Dotazník: ${survey.title}`;

//     // Potom načítame odpovede na dotazník
//     const answersRes = await fetch(`/api/surveys/${surveyId}/answers`);
//     if (!answersRes.ok) {
//       responsesContainer.textContent = 'Chyba pri načítaní odpovedí.';
//       return;
//     }
    
//     // Server returns direct array, not { responses: [...] }
//     const responses = await answersRes.json();
//     console.log('Received responses:', responses);

//     if (!responses || responses.length === 0) {
//       responsesContainer.textContent = 'Zatiaľ neboli odoslané žiadne odpovede.';
//       return;
//     }

//     // Pre každú odpoveď vykreslíme blok s otázkami a odpoveďami
//     responses.forEach((response, index) => {
//       const div = document.createElement('div');
//       div.className = 'response-block';
//       div.innerHTML = `
//         <h3>Odpoveď č. ${index + 1}</h3>
//         <p><strong>Používateľ:</strong> ${response.user_email}</p>
//         <p><strong>Odoslané:</strong> ${new Date(response.submitted_at).toLocaleString('sk-SK')}</p>
//       `;

//       // Create a map of answers by question_index for easier lookup
//       const answerMap = {};
//       response.answers.forEach(answerItem => {
//         answerMap[answerItem.question_index] = answerItem.answer_text;
//       });

//       // Prejdeme otázky podľa indexov, aby sme zobrazili text otázky a odpoveď
//       survey.questions.forEach((question, qIdx) => {
//         const answerText = answerMap[qIdx];
//         let displayAnswer = '';

//         if (answerText === undefined || answerText === null) {
//           displayAnswer = '(bez odpovede)';
//         } else if (answerText === '') {
//           displayAnswer = '(prázdna odpoveď)';
//         } else {
//           // Try to parse JSON for checkbox answers
//           try {
//             const parsed = JSON.parse(answerText);
//             if (Array.isArray(parsed)) {
//               displayAnswer = parsed.length > 0 ? parsed.join(', ') : '(žiadne možnosti nevybrané)';
//             } else {
//               displayAnswer = String(answerText);
//             }
//           } catch (e) {
//             // Not JSON, treat as regular string
//             displayAnswer = String(answerText);
//           }
//         }

//         const p = document.createElement('p');
//         p.innerHTML = `
//           <strong>Otázka:</strong> ${question.text}<br/>
//           <strong>Odpoveď:</strong> ${displayAnswer}
//         `;
//         div.appendChild(p);
//       });

//       responsesContainer.appendChild(div);
//     });
//   } catch (error) {
//     surveyTitleDiv.textContent = 'Nastala chyba pri načítaní dát.';
//     console.error('Error loading responses:', error);
//   }
// }

const surveyTitleDiv = document.getElementById('surveyTitle');
const responsesContainer = document.getElementById('responsesContainer');

const urlParams = new URLSearchParams(window.location.search);
const surveyId = urlParams.get('id');

let surveyData = null;
let responsesData = null;

if (!surveyId) {
  surveyTitleDiv.textContent = 'Neplatný alebo chýbajúci parameter ID dotazníka v URL.';
} else {
  loadResponses();
}

async function loadResponses() {
  try {
    // Najprv získame dotazník, aby sme vedeli názov a otázky
    const surveyRes = await fetch(`/api/surveys/${surveyId}`);
    if (!surveyRes.ok) {
      surveyTitleDiv.textContent = 'Dotazník nenájdený.';
      return;
    }
    const survey = await surveyRes.json();
    surveyData = survey;
    surveyTitleDiv.textContent = `Dotazník: ${survey.title}`;

    // Potom načítame odpovede na dotazník
    const answersRes = await fetch(`/api/surveys/${surveyId}/answers`);
    if (!answersRes.ok) {
      responsesContainer.textContent = 'Chyba pri načítaní odpovedí.';
      return;
    }
    
    // Server returns direct array, not { responses: [...] }
    const responses = await answersRes.json();
    responsesData = responses;
    console.log('Received responses:', responses);

    if (!responses || responses.length === 0) {
      responsesContainer.textContent = 'Zatiaľ neboli odoslané žiadne odpovede.';
      return;
    }

    // Add charts section
    createChartsSection();
    
    // Add separator
    const separator = document.createElement('hr');
    separator.style.cssText = 'margin: 40px 0; border: 1px solid rgba(255, 255, 255, 0.2);';
    responsesContainer.appendChild(separator);

    // Add title for individual responses
    const responsesTitle = document.createElement('h2');
    responsesTitle.textContent = 'Individuálne odpovede';
    responsesTitle.style.cssText = 'margin-top: 40px; color: #fff;';
    responsesContainer.appendChild(responsesTitle);

    // Pre každú odpoveď vykreslíme blok s otázkami a odpoveďami
    responses.forEach((response, index) => {
      const div = document.createElement('div');
      div.className = 'response-block';
      div.style.cssText = `
        margin-bottom: 30px;
        padding: 20px;
        background-color: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.1);
      `;
      div.innerHTML = `
        <h3 style="color: #6a11cb; margin-bottom: 15px;">Odpoveď č. ${index + 1}</h3>
        <p style="margin: 8px 0;"><strong>Používateľ:</strong> ${response.user_email}</p>
        <p style="margin: 8px 0;"><strong>Odoslané:</strong> ${new Date(response.submitted_at).toLocaleString('sk-SK')}</p>
      `;

      // Create a map of answers by question_index for easier lookup
      const answerMap = {};
      response.answers.forEach(answerItem => {
        answerMap[answerItem.question_index] = answerItem.answer_text;
      });

      // Prejdeme otázky podľa indexov, aby sme zobrazili text otázky a odpoveď
      survey.questions.forEach((question, qIdx) => {
        const answerText = answerMap[qIdx];
        let displayAnswer = '';

        if (answerText === undefined || answerText === null) {
          displayAnswer = '(bez odpovede)';
        } else if (answerText === '') {
          displayAnswer = '(prázdna odpoveď)';
        } else {
          // Try to parse JSON for checkbox answers
          try {
            const parsed = JSON.parse(answerText);
            if (Array.isArray(parsed)) {
              displayAnswer = parsed.length > 0 ? parsed.join(', ') : '(žiadne možnosti nevybrané)';
            } else {
              displayAnswer = String(answerText);
            }
          } catch (e) {
            // Not JSON, treat as regular string
            displayAnswer = String(answerText);
          }
        }

        const p = document.createElement('p');
        p.style.cssText = 'margin: 12px 0; padding: 8px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.1);';
        p.innerHTML = `
          <strong style="color: #2575fc;">Otázka:</strong> ${question.text}<br/>
          <strong style="color: #fff;">Odpoveď:</strong> <span style="color: #ccc;">${displayAnswer}</span>
        `;
        div.appendChild(p);
      });

      responsesContainer.appendChild(div);
    });
  } catch (error) {
    surveyTitleDiv.textContent = 'Nastala chyba pri načítaní dát.';
    console.error('Error loading responses:', error);
  }
}

function createChartsSection() {
  // Create charts container
  const chartsContainer = document.createElement('div');
  chartsContainer.id = 'chartsContainer';
  chartsContainer.style.cssText = 'margin-bottom: 40px;';
  
  // Add charts title
  const chartsTitle = document.createElement('h2');
  chartsTitle.textContent = 'Štatistiky odpovedí';
  chartsTitle.style.cssText = 'color: #fff; margin-bottom: 30px; text-align: center;';
  chartsContainer.appendChild(chartsTitle);

  // Process each question and create charts
  surveyData.questions.forEach((question, questionIndex) => {
    const questionData = analyzeQuestionData(question, questionIndex);
    if (questionData && questionData.hasData) {
      const chartSection = createChartSection(question, questionData, questionIndex);
      chartsContainer.appendChild(chartSection);
    }
  });

  responsesContainer.appendChild(chartsContainer);
}

function analyzeQuestionData(question, questionIndex) {
  const answerCounts = {};
  let totalResponses = 0;
  let hasData = false;

  responsesData.forEach(response => {
    const answerItem = response.answers.find(a => a.question_index === questionIndex);
    if (answerItem && answerItem.answer_text) {
      hasData = true;
      let answers = [];
      
      // Handle different answer types
      try {
        const parsed = JSON.parse(answerItem.answer_text);
        if (Array.isArray(parsed)) {
          answers = parsed; // Checkbox/multiple choice
        } else {
          answers = [String(answerItem.answer_text)];
        }
      } catch (e) {
        answers = [String(answerItem.answer_text)];
      }

      answers.forEach(answer => {
        if (answer && answer.trim()) {
          answerCounts[answer] = (answerCounts[answer] || 0) + 1;
          totalResponses++;
        }
      });
    }
  });

  return {
    hasData,
    answerCounts,
    totalResponses,
    labels: Object.keys(answerCounts),
    values: Object.values(answerCounts)
  };
}

function createChartSection(question, questionData, questionIndex) {
  const section = document.createElement('div');
  section.className = 'chart-section';
  section.style.cssText = `
    margin-bottom: 40px;
    padding: 25px;
    background-color: rgba(255, 255, 255, 0.05);
    border-radius: 15px;
    border: 1px solid rgba(255, 255, 255, 0.1);
  `;

  // Question title
  const questionTitle = document.createElement('h3');
  questionTitle.textContent = question.text;
  questionTitle.style.cssText = 'color: #6a11cb; margin-bottom: 20px; font-size: 18px;';
  section.appendChild(questionTitle);

  // Chart type selector
  const controlsDiv = document.createElement('div');
  controlsDiv.style.cssText = 'display: flex; align-items: center; margin-bottom: 20px; gap: 15px;';
  
  const label = document.createElement('label');
  label.textContent = 'Typ grafu:';
  label.style.cssText = 'color: #fff; font-weight: bold;';
  
  const select = document.createElement('select');
  select.style.cssText = `
    padding: 8px 12px;
    border-radius: 8px;
    border: none;
    background-color: rgba(255, 255, 255, 0.1);
    color: #fff;
    cursor: pointer;
  `;
  
  const chartTypes = [
    { value: 'pie', text: 'Koláčový graf' },
    { value: 'bar', text: 'Stĺpcový graf' },
    { value: 'doughnut', text: 'Prstenový graf' },
    { value: 'polarArea', text: 'Polárny graf' }
  ];
  
  chartTypes.forEach(type => {
    const option = document.createElement('option');
    option.value = type.value;
    option.textContent = type.text;
    select.appendChild(option);
  });

  controlsDiv.appendChild(label);
  controlsDiv.appendChild(select);
  section.appendChild(controlsDiv);

  // Canvas for chart
  const canvas = document.createElement('canvas');
  canvas.id = `chart-${questionIndex}`;
  canvas.style.cssText = 'max-height: 400px; background-color: rgba(255, 255, 255, 0.02); border-radius: 10px;';
  section.appendChild(canvas);

  // Initialize chart
  let chart = null;
  
  function updateChart(chartType = 'pie') {
    if (chart) {
      chart.destroy();
    }
    
    const ctx = canvas.getContext('2d');
    
    // Generate colors
    const colors = generateColors(questionData.labels.length);
    
    let chartData;
    
    if (chartType === 'bar') {
      // For bar charts, create separate datasets for each answer to show in legend
      chartData = {
        labels: ['Odpovede'], // Single category
        datasets: questionData.labels.map((label, index) => ({
          label: label,
          data: [questionData.values[index]],
          backgroundColor: colors.background[index],
          borderColor: colors.border[index],
          borderWidth: 2
        }))
      };
    } else {
      // For other chart types, use standard format
      chartData = {
        labels: questionData.labels,
        datasets: [{
          data: questionData.values,
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderWidth: 2
        }]
      };
    }

    const config = {
      type: chartType,
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true, // Always show legend
            labels: {
              color: '#fff',
              font: {
                size: 12
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: '#fff',
            bodyColor: '#fff',
            borderColor: 'rgba(255, 255, 255, 0.3)',
            borderWidth: 1,
            callbacks: {
              title: function(context) {
                return context[0].label || '';
              },
              label: function(context) {
                if (chartType === 'bar') {
                  return `Počet: ${context.parsed.y}`;
                } else {
                  return `${context.label}: ${context.parsed} (${Math.round((context.parsed / questionData.totalResponses) * 100)}%)`;
                }
              }
            }
          }
        },
        scales: chartType === 'bar' ? {
          x: {
            ticks: { 
              color: '#fff',
              maxRotation: 45,
              minRotation: 0
            },
            grid: { color: 'rgba(255, 255, 255, 0.1)' }
          },
          y: {
            beginAtZero: true,
            ticks: { 
              color: '#fff',
              stepSize: 1
            },
            grid: { color: 'rgba(255, 255, 255, 0.1)' }
          }
        } : {}
      }
    };
    
    chart = new Chart(ctx, config);
  }

  // Event listener for chart type change
  select.addEventListener('change', (e) => {
    updateChart(e.target.value);
  });

  // Initialize with pie chart
  // Wait for Chart.js to load
  if (typeof Chart !== 'undefined') {
    updateChart('pie');
  } else {
    // Load Chart.js if not already loaded
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js';
    script.onload = () => updateChart('pie');
    document.head.appendChild(script);
  }

  return section;
}

function generateColors(count) {
  const baseColors = [
    '#6a11cb', '#2575fc', '#ff6b6b', '#4ecdc4', '#45b7d1',
    '#96ceb4', '#ffeaa7', '#dda0dd', '#98d8c8', '#ff7675',
    '#fd79a8', '#fdcb6e', '#6c5ce7', '#a29bfe', '#74b9ff'
  ];
  
  const background = [];
  const border = [];
  
  for (let i = 0; i < count; i++) {
    const color = baseColors[i % baseColors.length];
    background.push(color + '80'); // Add transparency
    border.push(color);
  }
  
  return { background, border };
}

// Load Chart.js library
if (typeof Chart === 'undefined') {
  const script = document.createElement('script');
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js';
  document.head.appendChild(script);
}