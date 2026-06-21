# Student Exam Score Management System

A modern Node.js web application for displaying student exam scores and academic performance. Features a beautiful glass-morphism UI and is designed for AWS EC2 deployment with MySQL in a private subnet.

## 🎯 Features

- 📊 Single-page application for viewing student scores
- 👨‍🎓 Student details (name, enrollment number, email, class, DOB, address)
- 📈 Exam scores organized by exam and subject
- 🎨 Modern glass-morphism UI with gradient backgrounds
- 🔍 Search students by ID
- 📱 Fully responsive design
- ⚡ Fast API endpoints for data retrieval
- 🔐 Designed for private AWS EC2 database

## 📋 Database Schema

The system includes 6 tables:

### Core Tables:
- **STUDENT** - Student personal information linked to class
- **CLASS** - Class name, section, academic year
- **SUBJECT** - Subject details (name, code, max marks, passing marks)
- **EXAM** - Exam information (name, type, date, class)
- **EXAM_SCORE** - Central fact table linking student-exam-subject with marks, grade, remarks
- **TEACHER** - Teacher information linked to subject

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ and npm
- MySQL 5.7+ (running on private EC2 instance)
- SSH access to your EC2 instances

### Deployment on AWS EC2 (Application Server)

1. **SSH into your public EC2 instance**
   ```bash
   ssh -i your-key.pem ec2-user@your-ec2-public-ip
   ```

2. **Install Node.js and npm**
   ```bash
   # For Amazon Linux 2
   curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
   sudo yum install -y nodejs npm
   
   # For Ubuntu
   sudo apt update
   sudo apt install -y nodejs npm
   ```

3. **Upload/clone the project**
   ```bash
   # Option 1: Clone from git
   git clone <your-repository-url>
   cd aws_project
   
   # Option 2: Upload via SCP
   # scp -i your-key.pem -r aws_project ec2-user@your-ec2-public-ip:/home/ec2-user/
   ```

4. **Install dependencies**
   ```bash
   cd aws_project
   npm install
   ```

5. **Create .env file with database credentials**
   ```bash
   cp .env.example .env
   nano .env
   ```
   
   Update with your private EC2 database IP:
   ```
   DB_HOST=Private_ip of EC2
   DB_PORT=3306
   DB_USER=USER_created in mysql
   DB_PASSWORD=password_created in mysql
   DB_NAME=student_results
   PORT=3000
   NODE_ENV=production
   ```

6. **Initialize the database** (first time only)
   ```bash
   npm run setup-db
   ```
   
   This will:
   - Create all 6 tables
   - Insert sample data (5 students, 3 exams, 5 subjects)

7. **Test the application**
   ```bash
   npm start
   ```
   
   Visit: `http://your-ec2-public-ip:3000`

## 📡 API Endpoints

### Students
- `GET /api/students` - Get all students
- `GET /api/student/:id` - Get student details with scores
- `GET /api/student/:id/scores` - Get student exam scores only
- `GET /api/student-by-enrollment/:enrollment` - Search by enrollment number

### Exams
- `GET /api/exams` - Get all exams
- `GET /api/exam/:id` - Get exam details with all scores

### Health
- `GET /api/health` - Server health check

## 🏗️ AWS Architecture

```
                       Internet
                           ↓
                    Public Subnet (0.0.0.0/24)
                           ↓
                  EC2 Instance (Public IP)
              Node.js Application Server
                    (10.0.1.x/24)
                           ↓
              (VPC Internal Communication)
                           ↓
                   Private Subnet (0.0.0.0/24)
                           ↓
                 EC2 Instance (Private IP)
            MySQL Database Server (10.0.0.26)
                  Database: student_results
```

## 🔧 Setup Steps

### Step 1: Set Up Database EC2 Instance (Private Subnet)

1. **Launch EC2 Instance for MySQL**
   - AMI: Amazon Linux 2 or Ubuntu 22.04 LTS
   - Instance type: `t3.micro`
   - Subnet: Private Subnet
   - Private IP: `10.0.0.26` (or note the private IP assigned)

2. **Install MySQL Server**
   ```bash
   # For Amazon Linux 2
   sudo yum install -y mysql-server
   sudo systemctl start mysqld
   sudo systemctl enable mysqld
   
   # For Ubuntu
   sudo apt update
   sudo apt install -y mysql-server
   sudo systemctl start mysql
   sudo systemctl enable mysql
   ```

3. **Create Database and User**
   ```bash
   sudo mysql -u root
   ```
   
   In MySQL console:
   ```sql
   CREATE DATABASE student_results;
   CREATE USER 'user'@'%' IDENTIFIED BY 'password@123';
   GRANT ALL PRIVILEGES ON student_results.* TO 'user'@'%';
   FLUSH PRIVILEGES;
   EXIT;
   ```

4. **Configure Security Groups**
   - Inbound Rule: MySQL (3306) from Application EC2 security group

### Step 2: Set Up Application EC2 Instance (Public Subnet)

1. **Launch EC2 Instance**
   - AMI: Amazon Linux 2 or Ubuntu 22.04 LTS
   - Instance type: `t3.micro`
   - Subnet: Public Subnet
   - Assign Public IP: Yes
   - Security Group:
     - Inbound: SSH (22) from your IP, HTTP (80), HTTPS (443), Port 3000 for testing

2. **Connect and set up Node.js**
   ```bash
   ssh -i your-key.pem ec2-user@your-ec2-public-ip
   ```

3. **Install Node.js**
   ```bash
   curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
   sudo yum install -y nodejs npm
   ```

4. **Upload and configure application**
   ```bash
   # Clone or upload project
   git clone <your-repository-url>
   cd aws_project
   npm install
   
   # Create .env with database credentials
   cp .env.example .env
   # Edit .env with the database IP (10.0.0.26)
   ```

5. **Initialize database tables and sample data**
   ```bash
   npm run setup-db
   ```

### Step 3: Production Setup with PM2

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start application
pm2 start server.js --name "student-app"

# Auto-start on reboot
pm2 startup
pm2 save

# Check status
pm2 status
pm2 logs student-app
```

### Step 4: Set Up Nginx Reverse Proxy (Optional)

```bash
# Install Nginx
sudo yum install -y nginx  # Amazon Linux
sudo systemctl start nginx
sudo systemctl enable nginx

# Create Nginx config
sudo nano /etc/nginx/conf.d/student-app.conf
```

Add configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo systemctl reload nginx
```

### Step 5: Verify Network Connectivity

From Application EC2, test database connection:
```bash
mysql -h 10.0.0.26 -u web_host_server -p'Belwal$$@1' student_results -e "SELECT 1;"
```

Should return success if connectivity is correct.

## 📊 Sample Data

The system comes with sample data:

**Students** (5 students in Class 10):
- Arjun Kumar (STU001)
- Priya Singh (STU002)
- Amit Patel (STU003)
- Sneha Sharma (STU004)
- Rohan Gupta (STU005)

**Exams** (3 exams):
- Mid Term - 2024 (Midterm)
- Final Exam - 2024 (Final)
- Unit Test 1 (Unit Test)

**Subjects** (5 subjects):
- Mathematics
- English
- Science
- Social Studies
- Computer Science

## 🎨 UI Features

- **Glass-morphism Design** - Modern frosted glass effect
- **Gradient Background** - Beautiful purple-to-blue gradient
- **Responsive Layout** - Works on desktop, tablet, mobile
- **Real-time Search** - Find students instantly
- **Statistics Dashboard** - View overall performance metrics
- **Color-coded Status** - Pass/Fail indication with colors
- **Smooth Animations** - Professional transitions and effects

## 🔐 Security Best Practices

1. **Private Subnets** - Keep database EC2 in private subnet
2. **Security Groups** - Restrict database access to application EC2 only
3. **Network ACLs** - Configure proper inbound/outbound rules
4. **SSH Key Pairs** - Use strong SSH keys for EC2 access
5. **SSL/TLS** - Use HTTPS in production with Nginx
6. **Environment Variables** - Store credentials in `.env` (never commit to git)
7. **Database Backups** - Regular snapshots of EC2/database volumes
8. **Monitoring** - Use CloudWatch for EC2 metrics

## 📈 Cost Estimation (AWS Free Tier)

- **EC2 Application**: t3.micro (~$0 with free tier, ~$8/month after)
- **EC2 Database**: t3.micro (~$0 with free tier, ~$8/month after)
- **Data Transfer**: Minimal (intra-VPC is free)
- **EBS Storage**: 30GB free per month
- **Estimated Total**: $0-20/month within free tier

## 🛠️ Troubleshooting

### Cannot connect to database from application
```bash
# SSH into application EC2 and test connectivity
mysql -h 10.0.0.26 -u web_host_server -p'Belwal$$@1' student_results

# Check security groups allow traffic on port 3306
# Verify database EC2 has MySQL running and listening
sudo netstat -tlnp | grep 3306
```

### Application won't start
```bash
# Check .env file has correct values
cat .env

# Check Node.js and npm installed
node --version
npm --version

# Check port 3000 is not in use
sudo netstat -tlnp | grep 3000

# Review application logs
pm2 logs student-app
```

### Database initialization fails
```bash
# Verify MySQL is running
sudo systemctl status mysqld

# Check if database exists
mysql -u web_host_server -p'Belwal$$@1' -e "SHOW DATABASES;"

# Check user permissions
mysql -u root -e "SELECT User, Host FROM mysql.user WHERE User='web_host_server';"
```

### Network connectivity issues
```bash
# From application EC2, ping database EC2 private IP
ping 10.0.0.26

# Check security group inbound rules allow MySQL port 3306
# Check Network ACLs on both subnets
# Verify VPC routing between subnets

## 📝 License

MIT License

## 👨‍💻 Support

For issues or questions, please check:
1. `.env` configuration
2. RDS security groups
3. EC2 instance security groups
4. Database initialization status

## 🚀 Future Enhancements

- User authentication & authorization
- Add/Edit exam scores
- Detailed performance analytics
- Email notifications
- Data export (PDF, Excel)
- Parent/Student portal
- Admin dashboard
