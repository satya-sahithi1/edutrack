# EduTrack Backend - Part 2: Admin & Data Management

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup PostgreSQL Database
```bash
# Create database
createdb edutrack

# Run schema
psql -d edutrack -f schema.sql
```

### 3. Create Admin User
```sql
-- Run this in psql
INSERT INTO users (username, password_hash, role) 
VALUES ('admin', '$2b$10$YourHashedPasswordHere', 'admin');
```

To generate password hash:
```javascript
const bcrypt = require('bcrypt');
bcrypt.hash('your-password', 10).then(hash => console.log(hash));
```

### 4. Configure Environment
```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 5. Create Upload Directory
```bash
mkdir -p uploads/students
```

### 6. Start Server
```bash
npm run dev
```

## API Endpoints

### Admin Authentication
- `POST /api/admin/login` - Admin login
  ```json
  {
    "username": "admin",
    "password": "your-password"
  }
  ```

### Class Management
- `GET /api/admin/classes` - Get all classes
- `GET /api/admin/classes/:classId/students` - Get students by class

### Student Management
- `POST /api/admin/students` - Add single student (with photo upload)
  - Form data: admission_number, roll_number, name, class_id, password, photo (file)
  
- `POST /api/admin/students/bulk` - Bulk upload students
  ```json
  {
    "students": [
      {
        "admission_number": "2024001",
        "roll_number": "1",
        "name": "Student Name",
        "class_id": 1,
        "password": "default123"
      }
    ]
  }
  ```

- `PUT /api/admin/students/:id` - Update student
- `DELETE /api/admin/students/:id` - Delete student

## Authentication
All admin endpoints (except login) require JWT token in header:
```
Authorization: Bearer <token>
```

## File Upload
- Student photos: max 5MB, formats: jpg, jpeg, png
- Stored in: `/uploads/students/`
