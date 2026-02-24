# Survix: A Web-Based Survey System
[![Ask DeepWiki](https://devin.ai/assets/askdeepwiki.png)](https://deepwiki.com/Cajam11/Survix)

Survix is a full-stack web application designed for creating, managing, and analyzing surveys. It features a role-based system distinguishing between regular users who can fill out surveys and administrators who have full control over survey creation and response management. The application is built with Node.js, Express, and a MySQL database on the backend, and vanilla HTML, CSS, and JavaScript on the frontend.

## Key Features

*   **User Authentication:** Secure registration and login system for users.
*   **Role-Based Access:**
    *   **Admin:** Full CRUD (Create, Read, Update, Delete) functionality for surveys, view all user responses, and analyze survey statistics with dynamic charts.
    *   **User:** View available surveys, fill them out, and see completion status.
*   **Dynamic Survey Creation:** Admins can create surveys with various question types, including:
    *   Text input
    *   Single-choice (radio buttons)
    *   Multiple-choice (checkboxes)
*   **Survey Management:** A comprehensive admin dashboard to list, edit, and delete existing surveys.
*   **Response Analytics:** Admins can view individual responses and aggregated statistics presented in dynamic charts (Pie, Bar, Doughnut, etc.).
*   **User Dashboard:** A personalized dashboard for users showing available and completed surveys.

## Tech Stack

*   **Backend:** Node.js, Express.js
*   **Database:** MySQL
*   **Frontend:** HTML5, CSS3, JavaScript (ES6+)
*   **Node.js Dependencies:**
    *   `express`: Web application framework
    *   `mysql2`: MySQL database driver
    *   `body-parser`: Request body parsing middleware

## Project Structure

The repository is organized into a `public` directory for all frontend assets and a main `server.js` file for the backend logic.

```
.
├── public/
│   ├── css/              # Stylesheets for different pages
│   ├── js/               # Client-side JavaScript logic
│   ├── images/           # Application logos
│   ├── admin.html        # Admin survey management page
│   ├── dashboard.html    # User/Admin dashboard
│   ├── survey.html       # Survey listing page for users
│   ├── survey_fill.html  # Page for filling out a survey
│   └── ...               # Other HTML pages (login, register, etc.)
├── data/                 # JSON files (potentially for seeding or legacy data)
├── server.js             # Express server, API endpoints, and database logic
└── package.json          # Project dependencies and scripts
```

## Setup and Installation

Follow these steps to run the project locally.

### 1. Prerequisites

*   Node.js and npm installed
*   A running MySQL server instance

### 2. Clone the Repository

```bash
git clone https://github.com/cajam11/survix.git
cd survix
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Database Setup

1.  Connect to your MySQL server and create a database for the application.
    ```sql
    CREATE DATABASE surveys_app;
    USE surveys_app;
    ```
2.  Create the necessary tables by running the following SQL schema. This schema is inferred from the application's queries.

    ```sql
    -- Table for users
    CREATE TABLE users (
        email VARCHAR(255) PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user'
    );

    -- Table for surveys
    CREATE TABLE surveys (
        id BIGINT PRIMARY KEY,
        title VARCHAR(255) NOT NULL
    );

    -- Table for questions
    CREATE TABLE questions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        survey_id BIGINT NOT NULL,
        question_index INT NOT NULL,
        text TEXT NOT NULL,
        type VARCHAR(50) NOT NULL,
        required BOOLEAN NOT NULL DEFAULT 0,
        FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE
    );

    -- Table for question options (for radio/checkbox)
    CREATE TABLE question_options (
        id INT AUTO_INCREMENT PRIMARY KEY,
        question_id INT NOT NULL,
        option_text VARCHAR(255) NOT NULL,
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    -- Table for storing main answer metadata
    CREATE TABLE answers (
        id BIGINT PRIMARY KEY,
        survey_id BIGINT NOT NULL,
        user_email VARCHAR(255) NOT NULL,
        submitted_at TIMESTAMP NOT NULL,
        FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE,
        FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE
    );

    -- Table for storing individual answer values
    CREATE TABLE answer_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        answer_id BIGINT NOT NULL,
        question_index INT NOT NULL,
        value TEXT,
        FOREIGN KEY (answer_id) REFERENCES answers(id) ON DELETE CASCADE
    );
    ```

3.  To create an admin user, you can manually insert one:
    ```sql
    INSERT INTO users (email, username, password, role) VALUES ('email@admin', 'admin', 'admin123', 'admin');
    ```

### 5. Configure Database Connection

Open `server.js` and update the `dbConfig` object with your MySQL credentials.

```javascript
const dbConfig = {
  host: 'localhost',
  user: 'your_mysql_user',
  password: 'your_mysql_password',
  database: 'surveys_app'
};
```

### 6. Start the Server

```bash
npm start
```

The server will be running on `http://localhost:3000`. You can now access the application in your web browser.

## API Endpoints

The backend provides the following RESTful API endpoints:

| Method | Endpoint                        | Description                                     |
|--------|---------------------------------|-------------------------------------------------|
| `POST` | `/api/register`                 | Registers a new user.                           |
| `POST` | `/api/login`                    | Authenticates a user and returns user data.     |
| `GET`  | `/api/surveys`                  | Retrieves a list of all surveys.                |
| `POST` | `/api/surveys`                  | Creates a new survey (Admin only).              |
| `GET`  | `/api/surveys/:id`              | Retrieves a specific survey with its questions. |
| `PUT`  | `/api/surveys/:id`              | Updates an existing survey (Admin only).        |
| `DELETE`| `/api/surveys/:id`             | Deletes a survey (Admin only).                  |
| `POST` | `/api/surveys/:id/answers`      | Submits a user's answers for a survey.          |
| `GET`  | `/api/surveys/:id/answers`      | Retrieves all responses for a survey (Admin only). |
| `GET`  | `/api/surveys-with-status`      | Retrieves surveys with completion status for the current user. |
