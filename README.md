# 🎓 Test_School Competency Assessment Platform

A professional full-stack digital competency assessment platform with 3-step progressive evaluation, role-based access control, and automated certification system.

## 🚀 Live Demo

- **Frontend**: [https://your-app.vercel.app](https://your-app.vercel.app)
- **API**: [https://your-api.render.com](https://your-api.render.com)

## 📋 Admin Credentials (For Testing)

```
Email: admin@testschool.com
Password: Admin123!
```

## ✨ Features

### 🎯 Core Assessment System
- **3-Step Progressive Assessment**: A1/A2 → B1/B2 → C1/C2 certification levels
- **Smart Scoring Logic**: Automatic progression based on performance thresholds
- **Timer System**: Configurable exam timing with auto-submit functionality
- **No Retake Policy**: Failed Step 1 (<25%) blocks further attempts
- **Question Pool**: 22 competencies × 6 levels = 132 questions

### 👥 Role-Based Access Control
- **Students**: Take assessments and download certificates
- **Supervisors**: Monitor student progress and attempts
- **Admins**: Full system access, user management, and configuration

### 🔐 Security & Authentication
- **JWT Authentication**: Access + refresh token system
- **Email Verification**: OTP-based email verification required
- **Password Security**: bcrypt hashing with salt rounds
- **Role-Based Authorization**: Protected routes and API endpoints

### 📊 Admin Dashboard
- **User Management**: View all users with pagination
- **Exam Analytics**: Real-time statistics and attempt monitoring
- **Timer Configuration**: Adjustable minutes per question
- **System Settings**: Configurable platform parameters

### 📜 Certificate System
- **PDF Generation**: Automated certificate creation
- **Download Functionality**: Instant certificate download
- **Level Tracking**: Highest achieved competency level

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Redux Toolkit** + RTK Query for state management
- **Tailwind CSS** for responsive styling
- **React Router** for navigation
- **Vite** for fast development and building

### Backend
- **Node.js** + Express with TypeScript
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Nodemailer** for email services
- **PDFKit** for certificate generation
- **bcrypt** for password hashing

### DevOps & Deployment
- **Frontend**: Vercel
- **Backend**: Render
- **Database**: MongoDB Atlas
- **Version Control**: Git + GitHub

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- Gmail account (for email OTP)

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/test-school-platform.git
cd test-school-platform
```

### 2. Backend Setup
```bash
cd backend
npm install

# Copy environment file and configure
cp .env.example .env
# Edit .env with your MongoDB URI and Gmail credentials

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install

# Copy environment file
cp .env.example .env
# Edit .env if needed (default API URL should work)

# Start development server
npm run dev
```

### 4. Access Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000

## 📝 Environment Configuration

### Backend (.env)
```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/testschool

# JWT Secrets (generate strong random strings)
JWT_ACCESS_SECRET=your_super_long_random_access_secret
JWT_REFRESH_SECRET=your_super_long_random_refresh_secret

# Gmail SMTP (for OTP emails)
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password

# Other configurations
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:4000/api
```

## 🎯 Assessment Logic

### Step 1: A1/A2 Level (44 Questions)
- **< 25%**: ❌ Fail (no retake allowed)
- **25-49.99%**: 🥉 A1 certified (cannot proceed)
- **50-74.99%**: 🥈 A2 certified (cannot proceed)
- **≥ 75%**: 🥇 A2 certified + proceed to Step 2

### Step 2: B1/B2 Level (44 Questions)
- **< 25%**: 📍 Remain at A2
- **25-49.99%**: 🥉 B1 certified
- **50-74.99%**: 🥈 B2 certified
- **≥ 75%**: 🥇 B2 certified + proceed to Step 3

### Step 3: C1/C2 Level (44 Questions)
- **< 25%**: 📍 Remain at B2
- **25-49.99%**: 🥉 C1 certified
- **≥ 50%**: 🥇 C2 certified (highest level)

## 🏗 Project Structure

```
test-school-platform/
├── backend/
│   ├── src/
│   │   ├── controllers/     # API route handlers
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # Express routes
│   │   ├── middleware/     # Auth & validation
│   │   ├── utils/          # Helper functions
│   │   └── config/         # Database & environment
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── features/       # Feature-based modules
│   │   ├── routes/         # Page components
│   │   ├── store/          # Redux store setup
│   │   └── utils/          # Helper functions
│   ├── .env.example
│   └── package.json
├── DATABASE_DESIGN.md      # Database documentation
└── README.md
```

## 🔌 API Endpoints

### Authentication
```
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
POST /api/auth/verify-otp   # Email verification
POST /api/auth/forgot-password  # Password reset request
POST /api/auth/reset-password   # Password reset confirmation
```

### Exam System
```
POST /api/exam/start        # Start exam attempt
GET  /api/exam/attempt/:id  # Get exam questions
POST /api/exam/submit       # Submit exam answers
POST /api/exam/save-answers # Save answers (auto-save)
```

### Admin Panel
```
GET  /api/admin/users       # List all users
GET  /api/admin/attempts    # List exam attempts
GET  /api/admin/exam/stats  # Exam statistics
GET  /api/admin/settings/:key    # Get setting
POST /api/admin/settings/:key    # Update setting
```

### Certificates
```
POST /api/certificates/issue     # Generate certificate PDF
```

## 🚀 Deployment Guide

### Frontend (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Backend (Render)
1. Create new Web Service on Render
2. Connect GitHub repository
3. Set build command: `npm install && npm run build`
4. Set start command: `npm start`
5. Add environment variables

### Database (MongoDB Atlas)
1. Create cluster on MongoDB Atlas
2. Configure network access and database user
3. Get connection string for MONGODB_URI

## 🧪 Testing

### Test User Accounts
After deployment, create test accounts:

```javascript
// Admin User
{
  email: "admin@testschool.com",
  password: "Admin123!",
  role: "Admin"
}

// Student User  
{
  email: "student@testschool.com",
  password: "Student123!",
  role: "Student"
}

// Supervisor User
{
  email: "supervisor@testschool.com", 
  password: "Supervisor123!",
  role: "Supervisor"
}
```

## 📊 Database Design

Comprehensive database design with 6 collections:
- **Users**: Authentication and role management
- **Questions**: Assessment question pool
- **ExamAttempts**: User exam sessions and scoring
- **Certificates**: Issued digital certificates
- **OtpTokens**: Email verification tokens
- **Settings**: Configurable system parameters

See [DATABASE_DESIGN.md](./DATABASE_DESIGN.md) for detailed schema documentation.

## 🔒 Security Features

- **JWT Authentication** with access/refresh token rotation
- **Email Verification** required before system access
- **Password Hashing** with bcrypt and salt rounds
- **Role-Based Authorization** on all protected routes
- **Input Validation** with Zod schemas
- **CORS Protection** with configurable origins
- **Rate Limiting** on authentication endpoints

## 📱 Responsive Design

- **Mobile-First** approach with Tailwind CSS
- **Responsive Layouts** for all screen sizes
- **Touch-Friendly** interface elements
- **Optimized Performance** for mobile devices

## 🎨 UI/UX Features

- **Clean, Professional Design** with consistent styling
- **Loading States** for all async operations
- **Error Handling** with user-friendly messages
- **Success Feedback** for completed actions
- **Intuitive Navigation** with clear user flows

## 📈 Performance Optimizations

- **Code Splitting** with React lazy loading
- **API Caching** with RTK Query
- **Database Indexing** for optimized queries
- **Image Optimization** and lazy loading
- **Bundle Optimization** with Vite

## 🤝 Contributing

This is a job assessment project. For production use:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is created for job assessment purposes. All rights reserved.

## 👨‍💻 Developer

**Arefin Khan**
- Email: arefinkhan8364@gmail.com
- GitHub: [@yourusername](https://github.com/yourusername)

---

**Built with ❤️ for EForgeIT Full Stack Developer Assessment**