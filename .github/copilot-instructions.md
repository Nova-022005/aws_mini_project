# Copilot Instructions - Student Exam Score System

This is a Node.js Express application for managing and displaying student exam scores with a modern UI, designed for AWS EC2 deployment.

## Project Overview

**Purpose**: Single-page web application for viewing student exam scores and academic performance

**Stack**:
- Backend: Node.js + Express.js
- Database: MySQL (EC2 Private Subnet)
- Frontend: HTML5 + CSS3 + Vanilla JavaScript
- Deployment: AWS EC2 (Public Subnet) + EC2 (Private Subnet)

**Key Features**:
- Glass-morphism modern UI with gradient backgrounds
- RESTful API endpoints for student and exam data
- Responsive single-page application
- Sample data with 5 students, 3 exams, 5 subjects
- AWS EC2-ready with private database configuration

## Project Structure

```
aws_project/
├── server.js                 # Main Express server
├── package.json             # Dependencies
├── .env.example             # Environment variables template
├── README.md                # Full documentation
├── .github/
│   └── copilot-instructions.md
├── src/
│   ├── config/
│   │   └── database.js      # MySQL connection pool
│   ├── db/
│   │   └── init.js          # Database initialization with sample data
│   └── routes/
│       ├── students.js      # Student API endpoints
│       └── exams.js         # Exam API endpoints
└── public/
    └── index.html           # Single-page frontend
```

## AWS Deployment Architecture

```
Public Subnet                    Private Subnet
(EC2 Application)                (EC2 Database)
  - Node.js                      - MySQL
  - Port 3000/80/443             - Port 3306
```

## Database Credentials

- **Host**: 10.0.0.26 (Private IP of database EC2)
- **Port**: 3306
- **Database**: student_results
- **User**: web_host_server
- **Password**: Belwal$$@1

## Setup Instructions

### 1. Create Environment File
```bash
cp .env.example .env
```

.env content:
```
DB_HOST=10.0.0.26
DB_PORT=3306
DB_USER=web_host_server
DB_PASSWORD=Belwal$$@1
DB_NAME=student_results
PORT=3000
NODE_ENV=production
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Initialize Database
```bash
npm run setup-db
```
This creates all 6 tables and inserts sample data.

### 4. Start Application
**Production**:
```bash
npm start
```

**Development** (with auto-reload):
```bash
npm run dev
```

Server runs on http://localhost:3000

## Database Schema

### STUDENT
- student_id (PK)
- name, email, gender
- date_of_birth, address
- class_id (FK)
- enrollment_number (unique)

### CLASS
- class_id (PK)
- class_name, section
- academic_year

### SUBJECT
- subject_id (PK)
- subject_name, subject_code
- max_marks, passing_marks

### EXAM
- exam_id (PK)
- exam_name, exam_type
- exam_date
- class_id (FK)

### EXAM_SCORE (Fact Table)
- score_id (PK)
- student_id, exam_id, subject_id (FKs)
- marks_obtained, grade, remarks
- Unique constraint: (student_id, exam_id, subject_id)

### TEACHER
- teacher_id (PK)
- name, email, phone
- subject_id (FK)

## API Endpoints

### Students
- `GET /api/students` - All students
- `GET /api/student/:id` - Student details + scores
- `GET /api/student/:id/scores` - Scores only
- `GET /api/student-by-enrollment/:enrollment` - Search by enrollment

### Exams
- `GET /api/exams` - All exams
- `GET /api/exam/:id` - Exam details + all scores

### Health
- `GET /api/health` - Server status

## UI Features

- **Search**: Find students by ID or click "Random Student"
- **Dashboard**: Displays student info, statistics, and exam scores
- **Modern Design**: Glass-morphism effects, gradient backgrounds, smooth animations
- **Responsive**: Works on desktop, tablet, and mobile devices
- **Color Coding**: Green for passed, red for failed subjects

## AWS EC2 Deployment

### Architecture
```
Internet Gateway
    ↓
Public Subnet (EC2 - Application)
    ↓
VPC Internal Network (10.0.0.0/16)
    ↓
Private Subnet (EC2 - Database)
```

### Deployment Steps

1. **Set Up Database EC2 (Private Subnet)**
   - Launch t3.micro instance
   - Install MySQL: `sudo yum install -y mysql-server`
   - Create user: `CREATE USER 'web_host_server'@'10.0.1.0/255.255.255.0' IDENTIFIED BY 'Belwal$$@1';`
   - Create database: `CREATE DATABASE student_results;`
   - Grant privileges: `GRANT ALL PRIVILEGES ON student_results.* TO 'web_host_server'@'10.0.1.0/255.255.255.0';`

2. **Set Up Application EC2 (Public Subnet)**
   - Launch t3.micro instance with public IP
   - Install Node.js: `curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -; sudo yum install -y nodejs npm`
   - Clone/upload project
   - Create .env file with database IP (10.0.0.26)
   - Run: `npm install && npm run setup-db`

3. **Production Setup with PM2**
   - Install: `sudo npm install -g pm2`
   - Start: `pm2 start server.js --name "student-app"`
   - Persist: `pm2 startup && pm2 save`

4. **Configure Nginx Reverse Proxy**
   - Install: `sudo yum install -y nginx`
   - Forward port 80 to localhost:3000
   - Enable HTTPS with Let's Encrypt (optional)

## Key Notes

- **Sample Data**: 5 students with exam scores already populated
- **Database**: Runs on EC2 private subnet (10.0.0.26)
- **Application**: Runs on EC2 public subnet on port 3000
- **Security**: EC2-to-EC2 communication via VPC internal network

## Common Commands

```bash
npm install        # Install dependencies
npm start          # Start production server
npm run dev        # Start with auto-reload
npm run setup-db   # Initialize database
pm2 start server.js
pm2 stop server.js
pm2 logs server.js
```

## Troubleshooting

**Cannot connect to database**:
- Verify database EC2 is running and MySQL service is active
- Check security groups allow port 3306 between subnets
- Test: `mysql -h 10.0.0.26 -u web_host_server -p'Belwal$$@1' student_results`

**Application won't start**:
- Check .env file has correct database IP
- Verify Node.js installed: `node --version`
- Check port 3000 not in use: `sudo lsof -i :3000`

## Contact & Support

For detailed documentation, see [README.md](../README.md)
