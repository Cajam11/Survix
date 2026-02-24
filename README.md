<div align="center">

# 📊 Survix: A Web-Based Survey System

### *Create, Manage, and Analyze Surveys with Ease*

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

</div>

---

## 📖 Table of Contents

- [About](#-about)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Setup and Installation](#-setup-and-installation)
- [API Endpoints](#-api-endpoints)

---

## 🎯 About

**Survix** is a full-stack web application designed for creating, managing, and analyzing surveys. It features a role-based system distinguishing between regular users who can fill out surveys and administrators who have full control over survey creation and response management. 

Built with modern web technologies, Survix provides an intuitive interface for both survey creators and respondents, making data collection and analysis seamless and efficient.

---

## ✨ Key Features

### 🔐 **User Authentication**
Secure registration and login system with role-based access control.

### 👥 **Role-Based Access**

<table>
<tr>
<td width="50%">

#### 🛡️ **Admin Capabilities**
- ✅ Full CRUD operations for surveys
- 📊 View all user responses
- 📈 Analyze survey statistics with dynamic charts
- 🎨 Create custom survey templates

</td>
<td width="50%">

#### 👤 **User Capabilities**
- 📋 View available surveys
- ✍️ Fill out surveys easily
- ✔️ Track completion status
- 📊 See personal survey history

</td>
</tr>
</table>

### 📝 **Dynamic Survey Creation**
Admins can create surveys with various question types:
- 📄 **Text Input** - Open-ended responses
- ⭕ **Single Choice** - Radio button selections
- ☑️ **Multiple Choice** - Checkbox selections

### 📊 **Response Analytics**
Advanced analytics with dynamic visualizations:
- 🥧 Pie Charts
- 📊 Bar Charts
- 🍩 Doughnut Charts
- 📈 Real-time statistics

### 🎛️ **Comprehensive Dashboards**
- **Admin Dashboard**: Complete survey management interface
- **User Dashboard**: Personalized survey tracking

---

## 🛠️ Tech Stack

### **Backend**
- 🟢 **Node.js** - Runtime environment
- ⚡ **Express.js** - Web application framework
- 🗄️ **MySQL** - Relational database

### **Frontend**
- 🌐 **HTML5** - Structure
- 🎨 **CSS3** - Styling
- ⚙️ **JavaScript (ES6+)** - Interactivity

### **Dependencies**
```json
├── express        → Web application framework
├── mysql2         → MySQL database driver
└── body-parser    → Request body parsing middleware
```

---

## 📁 Project Structure

```
survix/
│
├── 📂 public/
│   ├── 🎨 css/              # Stylesheets for different pages
│   ├── ⚙️ js/               # Client-side JavaScript logic
│   ├── 🖼️ images/           # Application logos
│   ├── 🛡️ admin.html        # Admin survey management page
│   ├── 📊 dashboard.html    # User/Admin dashboard
│   ├── 📋 survey.html       # Survey listing page for users
│   ├── ✍️ survey_fill.html  # Page for filling out a survey
│   └── 📄 ...               # Other HTML pages (login, register, etc.)
│
├── 📂 data/                 # JSON files (for seeding or legacy data)
├── 🚀 server.js             # Express server, API endpoints, and database logic
├── 📦 package.json          # Project dependencies and scripts
└── 📖 README.md             # You are here!
```

---

## 🚀 Setup and Installation

> **Prerequisites:** Make sure you have Node.js, npm, and MySQL installed on your system.

### **Step 1️⃣: Clone the Repository**

```bash
git clone https://github.com/cajam11/survix.git
cd survix
```

### **Step 2️⃣: Install Dependencies**

```bash
npm install
```

### **Step 3️⃣: Database Setup**

#### 🗄️ **Create the Database**

Connect to your MySQL server and create a database:

```sql
CREATE DATABASE surveys_app;
USE surveys_app;
```

#### 📋 **Create Tables**

Run the following SQL schema to create all necessary tables:

```sql
-- 👥 Table for users
CREATE TABLE users (
    email VARCHAR(255) PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user'
);

-- 📊 Table for surveys
CREATE TABLE surveys (
    id BIGINT PRIMARY KEY,
    title VARCHAR(255) NOT NULL
);

-- ❓ Table for questions
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    survey_id BIGINT NOT NULL,
    question_index INT NOT NULL,
    text TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    required BOOLEAN NOT NULL DEFAULT 0,
    FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE
);

-- ☑️ Table for question options (for radio/checkbox)
CREATE TABLE question_options (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    option_text VARCHAR(255) NOT NULL,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- 📝 Table for storing main answer metadata
CREATE TABLE answers (
    id BIGINT PRIMARY KEY,
    survey_id BIGINT NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    submitted_at TIMESTAMP NOT NULL,
    FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE,
    FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE
);

-- 📋 Table for storing individual answer values
CREATE TABLE answer_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    answer_id BIGINT NOT NULL,
    question_index INT NOT NULL,
    value TEXT,
    FOREIGN KEY (answer_id) REFERENCES answers(id) ON DELETE CASCADE
);
```

#### 🛡️ **Create an Admin User**

Insert a default admin user:

```sql
INSERT INTO users (email, username, password, role) 
VALUES ('email@admin', 'admin', 'admin123', 'admin');
```

> ⚠️ **Security Note:** Change the default admin credentials after first login!

### **Step 4️⃣: Configure Database Connection**

Open [server.js](server.js) and update the `dbConfig` object with your MySQL credentials:

```javascript
const dbConfig = {
  host: 'localhost',
  user: 'your_mysql_user',
  password: 'your_mysql_password',
  database: 'surveys_app'
};
```

### **Step 5️⃣: Start the Server**

```bash
npm start
```

🎉 **Success!** The server is now running on `http://localhost:3000`

---

## 🔌 API Endpoints

The backend provides the following RESTful API endpoints:

### 👤 **Authentication**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/api/register` | 📝 Registers a new user | Public |
| `POST` | `/api/login` | 🔐 Authenticates a user and returns user data | Public |

### 📊 **Surveys**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/api/surveys` | 📋 Retrieves a list of all surveys | All Users |
| `POST` | `/api/surveys` | ➕ Creates a new survey | 🛡️ Admin Only |
| `GET` | `/api/surveys/:id` | 🔍 Retrieves a specific survey with questions | All Users |
| `PUT` | `/api/surveys/:id` | ✏️ Updates an existing survey | 🛡️ Admin Only |
| `DELETE` | `/api/surveys/:id` | 🗑️ Deletes a survey | 🛡️ Admin Only |

### 📝 **Answers & Responses**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/api/surveys/:id/answers` | ✍️ Submits user's answers for a survey | All Users |
| `GET` | `/api/surveys/:id/answers` | 📊 Retrieves all responses for a survey | 🛡️ Admin Only |
| `GET` | `/api/surveys-with-status` | ✅ Retrieves surveys with completion status | All Users |

---

<div align="center">

### 🌟 **Made with ❤️ for better survey experiences** 🌟

**[⬆ Back to Top](#-survix-a-web-based-survey-system)**

</div>
