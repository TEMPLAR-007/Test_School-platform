# Test_School Assessment Platform

A digital competency assessment system with 3-step progressive evaluation and role-based access.

## Live Demo

[https://test-school-platform.vercel.app](https://test-school-platform.vercel.app)

## Test Accounts
```
Admin:      admin@testschool.local      / testpass1234
Student:    student@testschool.local    / testpass1234  
Supervisor: supervisor@testschool.local / testpass1234
```

## Features

- **3-Step Assessment**: A1/A2 → B1/B2 → C1/C2 progression
- **Role-Based Access**: Admin, Student, Supervisor roles
- **Timer System**: Configurable with auto-submit
- **Email Verification**: OTP-based authentication
- **PDF Certificates**: Downloadable completion certificates
- **Admin Dashboard**: User management and exam analytics

## Tech Stack

**Frontend**: React, TypeScript, Redux Toolkit, Tailwind CSS  
**Backend**: Node.js, Express, TypeScript, MongoDB  
**Auth**: JWT with email OTP verification  
**Deployment**: Vercel (frontend) + Render (backend)

## Quick Setup

### Prerequisites
- Node.js 18+
- MongoDB
- Gmail account for email OTP

### Installation
```bash
# Clone repository
git clone https://github.com/TEMPLAR-007/Test_School-platform.git
cd Test_School-platform

# Backend setup
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run dev

# Frontend setup (new terminal)
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Environment Setup

**Backend (.env)**:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_ACCESS_SECRET=your_long_random_secret
JWT_REFRESH_SECRET=your_other_long_random_secret
SMTP_USER=your-gmail@gmail.com
SMTP_PASS=your-gmail-app-password
```

**Frontend (.env)**:
```env
VITE_API_BASE_URL=http://localhost:4000/api
```

## Assessment Logic

**Step 1 (A1/A2)**: 44 questions
- < 25%: Fail (no retake)
- 25-49%: A1 certified
- 50-74%: A2 certified
- ≥ 75%: A2 + proceed to Step 2

**Step 2 (B1/B2)**: 44 questions  
- < 25%: Stay A2
- 25-49%: B1 certified
- 50-74%: B2 certified
- ≥ 75%: B2 + proceed to Step 3

**Step 3 (C1/C2)**: 44 questions
- < 25%: Stay B2
- 25-49%: C1 certified
- ≥ 50%: C2 certified

## API Endpoints

```
POST /api/auth/register    # User registration
POST /api/auth/login       # User login
POST /api/auth/verify-otp  # Email verification
POST /api/exam/start       # Start exam
POST /api/exam/submit      # Submit answers
GET  /api/admin/users      # Admin: List users
GET  /api/admin/attempts   # Admin: Exam attempts
```

## Database

6 MongoDB collections:
- **Users**: Authentication and roles
- **Questions**: Assessment question pool (132 total)
- **ExamAttempts**: User exam sessions
- **Certificates**: Issued certificates
- **OtpTokens**: Email verification
- **Settings**: System configuration


## Developer

**Arefin Khan**  
Email: arefinkhan8364@gmail.com  
GitHub: [@TEMPLAR-007](https://github.com/TEMPLAR-007)
