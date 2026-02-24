const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Konfigurácia databázy
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Admin123', // uprav podľa seba
  database: 'surveys_app' // Fixed: should match your CREATE DATABASE name
};

let db;
(async () => {
  try {
    db = await mysql.createConnection(dbConfig);
    console.log('Pripojenie k databáze úspešné.');
  } catch (err) {
    console.error('Chyba pripojenia k databáze:', err);
  }
})();

// // Konfigurácia databázy
// const dbConfig = {
//   host: 'sql305.infinityfree.com',
//   user: 'if0_40085242',
//   password: 'hxmLRVj6D2dbT', // uprav podľa seba
//   database: 'if0_40085242_surveys_app' // Fixed: should match your CREATE DATABASE name
// };

// let db;
// (async () => {
//   try {
//     db = await mysql.createConnection(dbConfig);
//     console.log('Pripojenie k databáze úspešné.');
//   } catch (err) {
//     console.error('Chyba pripojenia k databáze:', err);
//   }
// })();




// Registrácia
app.post('/api/register', async (req, res) => {
  const { email, username, password } = req.body;
  if (!email || !username || !password) {
    return res.status(400).json({ error: 'Vyplň všetky polia' });
  }
  try {
    const [users] = await db.execute('SELECT email FROM users WHERE email = ?', [email]);
    if (users.length > 0) {
      return res.status(400).json({ error: 'Email už existuje' });
    }
    await db.execute(
      'INSERT INTO users (email, username, password, role) VALUES (?, ?, ?, ?)',
      [email, username, password, 'user']
    );
    res.status(201).json({ message: 'Registrácia úspešná' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba servera' });
  }
});

// Prihlásenie
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.execute(
      'SELECT email, username, role FROM users WHERE email = ? AND password = ?',
      [email, password]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Nesprávny email alebo heslo' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba servera' });
  }
});

// Vytvorenie dotazníka
app.post('/api/surveys', async (req, res) => {
  const { id, title, questions } = req.body;
  try {
    await db.execute('INSERT INTO surveys (id, title) VALUES (?, ?)', [id, title]);
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const [result] = await db.execute(
        'INSERT INTO questions (survey_id, question_index, text, type, required) VALUES (?, ?, ?, ?, ?)',
        [id, i, q.text, q.type, q.required]
      );
      if (q.type === 'radio' || q.type === 'checkbox') {
        for (const option of q.options) {
          await db.execute(
            'INSERT INTO question_options (question_id, option_text) VALUES (?, ?)', // Fixed: table name
            [result.insertId, option]
          );
        }
      }
    }
    res.status(201).json({ message: 'Dotazník vytvorený' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba pri vytváraní dotazníka' });
  }
});

// Získanie všetkých dotazníkov
app.get('/api/surveys', async (req, res) => {
  try {
    const [surveys] = await db.execute('SELECT * FROM surveys');
    res.json(surveys);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba pri načítaní dotazníkov' });
  }
});

// Získanie konkrétneho dotazníka s otázkami
app.get('/api/surveys/:id', async (req, res) => {
  const surveyId = req.params.id;
  try {
    // Get survey info
    const [surveys] = await db.execute('SELECT * FROM surveys WHERE id = ?', [surveyId]);
    if (surveys.length === 0) {
      return res.status(404).json({ error: 'Dotazník nenájdený' });
    }
    
    // Get questions
    const [questions] = await db.execute(
      'SELECT * FROM questions WHERE survey_id = ? ORDER BY question_index',
      [surveyId]
    );
    
    // Get options for each question
    for (let question of questions) {
      if (question.type === 'radio' || question.type === 'checkbox') {
        const [options] = await db.execute(
          'SELECT option_text FROM question_options WHERE question_id = ?',
          [question.id]
        );
        question.options = options.map(opt => opt.option_text);
      }
    }
    
    res.json({
      ...surveys[0],
      questions: questions
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba pri načítaní dotazníka' });
  }
});

// Uloženie odpovedí
app.post('/api/surveys/:id/answers', async (req, res) => {
  const surveyId = req.params.id;
  const { userEmail, answers, answerId } = req.body;
  
  console.log('Received data:', { surveyId, userEmail, answers, answerId });
  
  // Validation
  if (!userEmail || !answers || !answerId) {
    return res.status(400).json({ error: 'Chýbajú požadované údaje (userEmail, answers, answerId)' });
  }
  
  if (!Array.isArray(answers)) {
    return res.status(400).json({ error: 'Answers musí byť pole' });
  }
  
  try {
    // First check if survey exists
    const [surveyCheck] = await db.execute('SELECT id FROM surveys WHERE id = ?', [surveyId]);
    if (surveyCheck.length === 0) {
      return res.status(404).json({ error: 'Dotazník neexistuje' });
    }
    
    // Check if user exists
    const [userCheck] = await db.execute('SELECT email FROM users WHERE email = ?', [userEmail]);
    if (userCheck.length === 0) {
      return res.status(400).json({ error: 'Používateľ neexistuje' });
    }
    
    // Insert main answer record
    await db.execute(
      'INSERT INTO answers (id, survey_id, user_email, submitted_at) VALUES (?, ?, ?, ?)',
      [answerId, surveyId, userEmail, new Date()]
    );
    
    console.log('Main answer record inserted');
    
    // Insert individual answer items
    for (const item of answers) {
      console.log('Processing answer item:', item);
      
      if (item.question_index === undefined || item.answer_text === undefined) {
        console.error('Invalid answer item:', item);
        continue; // Skip invalid items
      }
      
      // Convert answer_text to string for storage
      let answerValue;
      if (Array.isArray(item.answer_text)) {
        answerValue = JSON.stringify(item.answer_text);
      } else {
        answerValue = String(item.answer_text);
      }
      
      await db.execute(
        'INSERT INTO answer_items (answer_id, question_index, value) VALUES (?, ?, ?)',
        [answerId, item.question_index, answerValue]
      );
    }
    
    console.log('All answer items inserted successfully');
    res.status(201).json({ message: 'Odpovede boli uložené' });
    
  } catch (err) {
    console.error('Detailed error:', err);
    
    // Check for specific MySQL errors
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Odpoveď s týmto ID už existuje' });
    } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ error: 'Neplatné ID dotazníka alebo používateľa' });
    }
    
    res.status(500).json({ error: 'Chyba pri ukladaní odpovedí: ' + err.message });
  }
});

// Získanie odpovedí na dotazník
app.get('/api/surveys/:id/answers', async (req, res) => {
  const surveyId = req.params.id;
  try {
    const [answers] = await db.execute(
      'SELECT * FROM answers WHERE survey_id = ?',
      [surveyId]
    );
    const result = [];
    for (const a of answers) {
      const [items] = await db.execute(
        'SELECT question_index, value FROM answer_items WHERE answer_id = ?', // Fixed: column name
        [a.id]
      );
      result.push({
        id: a.id,
        user_email: a.user_email,
        submitted_at: a.submitted_at,
        answers: items.map(i => ({
          question_index: i.question_index,
          answer_text: i.value // Fixed: column name
        }))
      });
    }
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba pri načítaní odpovedí' });
  }
});

// Add this to your server.js
app.get('/api/surveys-with-status', async (req, res) => {
  const { email } = req.query;
  try {
    // Get all surveys with question counts in one query
    const [surveys] = await db.execute(`
      SELECT s.id, s.title, COUNT(q.id) as question_count
      FROM surveys s
      LEFT JOIN questions q ON s.id = q.survey_id
      GROUP BY s.id, s.title
    `);
    
    // Get completed survey IDs for this user
    const [userAnswers] = await db.execute(
      'SELECT DISTINCT survey_id FROM answers WHERE user_email = ?', 
      [email]
    );
    
    const completed = userAnswers.map(row => row.survey_id);
    
    // Format surveys with question count
    const surveysWithQuestions = surveys.map(survey => ({
      ...survey,
      questions: { length: survey.question_count }
    }));
    
    res.json({ surveys: surveysWithQuestions, completed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba pri načítaní dotazníkov' });
  }
});

// Update survey (PUT)
app.put('/api/surveys/:id', async (req, res) => {
  const surveyId = req.params.id;
  const { title, questions } = req.body;
  
  try {
    // Update survey title
    await db.execute('UPDATE surveys SET title = ? WHERE id = ?', [title, surveyId]);
    
    // Delete existing questions and options
    await db.execute('DELETE FROM questions WHERE survey_id = ?', [surveyId]);
    
    // Insert new questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const [result] = await db.execute(
        'INSERT INTO questions (survey_id, question_index, text, type, required) VALUES (?, ?, ?, ?, ?)',
        [surveyId, i, q.text, q.type, q.required]
      );
      
      if (q.type === 'radio' || q.type === 'checkbox') {
        for (const option of q.options) {
          await db.execute(
            'INSERT INTO question_options (question_id, option_text) VALUES (?, ?)',
            [result.insertId, option]
          );
        }
      }
    }
    
    res.json({ message: 'Dotazník aktualizovaný' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba pri aktualizácii dotazníka' });
  }
});

// Delete survey (DELETE)
app.delete('/api/surveys/:id', async (req, res) => {
  const surveyId = req.params.id;
  
  try {
    await db.execute('DELETE FROM surveys WHERE id = ?', [surveyId]);
    res.json({ message: 'Dotazník vymazaný' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Chyba pri mazaní dotazníka' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server beží na http://localhost:${PORT}`);
});