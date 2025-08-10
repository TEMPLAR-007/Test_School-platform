# Test_School Competency Assessment Platform
## Database Design Document

---

### **Project Overview**
A multi-stage digital competency assessment platform with 3-step progressive evaluation (A1→C2 levels), role-based access control, and automated certification system.

### **Database Technology**
- **Database**: MongoDB (NoSQL Document Database)
- **ODM**: Mongoose with TypeScript
- **Hosting**: MongoDB Atlas (Cloud)

---

## **Database Schema Design**

### **1. Users Collection**
**Purpose**: Store user accounts with role-based access control

```typescript
interface UserDocument {
    _id: ObjectId                    // Primary Key
    email: string                    // Unique, indexed, lowercase
    passwordHash: string             // bcrypt hashed password
    role: "Admin" | "Student" | "Supervisor"  // User role enum
    isEmailVerified: boolean         // Email verification status
    otpVersion: number              // Token invalidation version
    createdAt: Date                 // Auto-generated timestamp
    updatedAt: Date                 // Auto-generated timestamp
}
```

**Indexes**:
- `email` (unique, ascending)
- `role` (ascending)

**Relationships**:
- One-to-Many with ExamAttempts
- One-to-Many with Certificates
- One-to-Many with OtpTokens
- One-to-Many with Settings (updatedBy)

---

### **2. Questions Collection**
**Purpose**: Store assessment questions categorized by competency and level

```typescript
interface QuestionDocument {
    _id: ObjectId                    // Primary Key
    competency: string               // One of 22 competencies (COMP_1 to COMP_22)
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2"  // Difficulty level
    text: string                     // Question text
    options: Array<{                 // Multiple choice options
        id: string                   // Option identifier (a, b, c, d)
        text: string                 // Option text
    }>
    correctOptionId: string          // Reference to correct option ID
    createdAt: Date                 // Auto-generated timestamp
    updatedAt: Date                 // Auto-generated timestamp
}
```

**Indexes**:
- `competency` (ascending)
- `level` (ascending)
- `{competency: 1, level: 1}` (compound index)

**Validation**:
- Minimum 2 options per question
- correctOptionId must match one of the option IDs

---

### **3. ExamAttempts Collection**
**Purpose**: Track user exam attempts with scoring and progression logic

```typescript
interface ExamAttemptDocument {
    _id: ObjectId                    // Primary Key
    userId: ObjectId                 // Foreign Key to Users
    step: 1 | 2 | 3                 // Exam step number
    status: "IN_PROGRESS" | "COMPLETED" | "AUTO_SUBMITTED" | "CANCELLED"
    questions: Array<{               // User answers
        questionId: ObjectId         // Foreign Key to Questions
        selectedOptionId?: string    // User's selected option
        isCorrect?: boolean         // Answer correctness
    }>
    totalQuestions: number          // Total questions in attempt
    correctCount: number            // Number of correct answers
    scorePercent: number            // Calculated score percentage
    certifiedLevelAtThisStep?: "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | null
    canProceed: boolean             // Can advance to next step
    startedAt: Date                 // Exam start time
    endsAt: Date                    // Exam end time (for timer)
    submittedAt?: Date              // Submission timestamp
}
```

**Indexes**:
- `userId` (ascending)
- `{userId: 1, step: 1, status: 1}` (compound index)

**Business Logic**:
- Step 1: A1/A2 levels, 44 questions
- Step 2: B1/B2 levels, 44 questions  
- Step 3: C1/C2 levels, 44 questions

---

### **4. Certificates Collection**
**Purpose**: Store issued digital certificates

```typescript
interface CertificateDocument {
    _id: ObjectId                    // Primary Key
    userId: ObjectId                 // Foreign Key to Users
    userEmail: string                // User email (denormalized for quick access)
    highestLevel: "A1" | "A2" | "B1" | "B2" | "C1" | "C2"  // Achieved level
    issuedAt: Date                   // Certificate issue date
}
```

**Indexes**:
- `userId` (ascending)
- `userEmail` (ascending)
- `{userId: 1, issuedAt: -1}` (compound index, latest first)

---

### **5. OtpTokens Collection**
**Purpose**: Manage OTP tokens for email verification and password reset

```typescript
interface OtpTokenDocument {
    _id: ObjectId                    // Primary Key
    userId: ObjectId                 // Foreign Key to Users
    code: string                     // 6-digit OTP code
    expiresAt: Date                  // Token expiration time
    purpose: "EMAIL_VERIFY" | "PASSWORD_RESET" | "LOGIN_2FA"  // OTP purpose
    otpVersion: number               // Version for token invalidation
    createdAt: Date                  // Auto-generated timestamp
}
```

**Indexes**:
- `userId` (ascending)
- `expiresAt` (ascending, TTL index for auto-cleanup)
- `{userId: 1, purpose: 1}` (compound index)

**TTL**: Automatic cleanup of expired tokens

---

### **6. Settings Collection**
**Purpose**: Store configurable system settings

```typescript
interface SettingsDocument {
    _id: ObjectId                    // Primary Key
    key: string                      // Setting key (unique)
    value: any                       // Setting value (mixed type)
    updatedAt: Date                  // Last update timestamp
    updatedBy: ObjectId              // Foreign Key to Users (admin who updated)
}
```

**Indexes**:
- `key` (unique, ascending)

**Common Settings**:
- `timer.minutesPerQuestion`: Number (default: 1)
- `exam.questionsPerStep`: Number (default: 44)

---

## **Entity Relationship Diagram**

```
┌─────────────┐       ┌─────────────────┐       ┌─────────────┐
│    Users    │──────▶│  ExamAttempts   │──────▶│  Questions  │
│             │ 1:N   │                 │ N:M   │             │
│ _id (PK)    │       │ _id (PK)        │       │ _id (PK)    │
│ email       │       │ userId (FK)     │       │ competency  │
│ role        │       │ step            │       │ level       │
│ ...         │       │ questions[]     │       │ text        │
└─────────────┘       │ ...             │       │ options[]   │
       │               └─────────────────┘       │ ...         │
       │                                         └─────────────┘
       │               ┌─────────────────┐
       └──────────────▶│  Certificates   │
       │ 1:N           │                 │
       │               │ _id (PK)        │
       │               │ userId (FK)     │
       │               │ highestLevel    │
       │               │ ...             │
       │               └─────────────────┘
       │
       │               ┌─────────────────┐
       └──────────────▶│   OtpTokens     │
       │ 1:N           │                 │
       │               │ _id (PK)        │
       │               │ userId (FK)     │
       │               │ code            │
       │               │ purpose         │
       │               │ ...             │
       │               └─────────────────┘
       │
       │               ┌─────────────────┐
       └──────────────▶│    Settings     │
         1:N           │                 │
                       │ _id (PK)        │
                       │ key             │
                       │ value           │
                       │ updatedBy (FK)  │
                       │ ...             │
                       └─────────────────┘
```

---

## **Data Flow & Business Logic**

### **Assessment Flow**
1. **User Registration** → Creates User record with `isEmailVerified: false`
2. **Email Verification** → OtpToken created → User verified
3. **Exam Start** → ExamAttempt created with `status: "IN_PROGRESS"`
4. **Question Selection** → Random questions from appropriate competency/level
5. **Answer Submission** → Updates ExamAttempt.questions array
6. **Exam Completion** → Calculates score, determines certification level
7. **Certificate Generation** → Creates Certificate record if qualified

### **Scoring Logic**
```
Step 1 (A1/A2):
- Score < 25%: Fail (no retake)
- Score 25-49.99%: A1 certified
- Score 50-74.99%: A2 certified  
- Score ≥ 75%: A2 certified + proceed to Step 2

Step 2 (B1/B2):
- Score < 25%: Remain at A2
- Score 25-49.99%: B1 certified
- Score 50-74.99%: B2 certified
- Score ≥ 75%: B2 certified + proceed to Step 3

Step 3 (C1/C2):
- Score < 25%: Remain at B2
- Score 25-49.99%: C1 certified
- Score ≥ 50%: C2 certified
```

---

## **Security Considerations**

### **Data Protection**
- **Passwords**: bcrypt hashed with salt rounds
- **JWT Tokens**: Short-lived access tokens + long-lived refresh tokens
- **OTP Security**: Time-limited, version-controlled tokens
- **Email Verification**: Required before system access

### **Database Security**
- **Indexes**: Optimized for query performance
- **Validation**: Schema-level data validation
- **TTL**: Automatic cleanup of expired tokens
- **Access Control**: Role-based permissions

---

## **Performance Optimizations**

### **Indexing Strategy**
- **Single Field Indexes**: email, userId, competency, level
- **Compound Indexes**: {competency, level}, {userId, step, status}
- **TTL Indexes**: Automatic cleanup of expired OTP tokens

### **Query Optimization**
- **Pagination**: Implemented on all list endpoints
- **Aggregation**: Used for statistics and reporting
- **Projection**: Only fetch required fields

---

## **Scalability Considerations**

### **Horizontal Scaling**
- **Sharding**: Can shard by userId for user-specific collections
- **Read Replicas**: Support for read-heavy workloads
- **Caching**: Redis integration ready for session management

### **Data Growth Management**
- **Archiving**: Old exam attempts can be archived
- **Cleanup**: Automated cleanup of expired tokens
- **Monitoring**: Database performance monitoring ready

---

## **Backup & Recovery**

### **MongoDB Atlas Features**
- **Automated Backups**: Point-in-time recovery
- **Cross-Region Replication**: High availability
- **Monitoring**: Real-time performance metrics
- **Security**: Network isolation and encryption

---

**Document Version**: 1.0  
**Last Updated**: January 2025  
**Database Schema Version**: 1.0  
**Compatible MongoDB Version**: 4.4+