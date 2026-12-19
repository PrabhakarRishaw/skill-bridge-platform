# SkillBridge – Student Skill Exchange Platform 🎓

**Learn Together. Grow Together.**

SkillBridge is a student-focused skill exchange platform designed to help college students connect, share knowledge, exchange skills, and learn from each other.

The platform provides a centralized interface where students can explore skills, connect with mentors, participate in learning activities, and collaborate with fellow students.

## 🌐 Live Demo

**Live Website:** https://skill-bridge-platform-nboo.netlify.app

**GitHub Repository:** https://github.com/PrabhakarRishaw/skill-bridge-platform

> Note: The Netlify site's public visibility needs to be enabled before everyone can access the live demo.

## ✨ Features

- **Student Dashboard** – View learning activities and progress.
- **Skill Exploration** – Explore different skills and learning opportunities.
- **Skill Exchange** – Discover peer-to-peer skill exchange opportunities.
- **Mentorship** – Explore mentorship opportunities.
- **Chat Interface** – User interface for student communication.
- **Notifications** – Stay updated with platform activities.
- **Quiz System** – Practice knowledge through quizzes.
- **Learning Resources** – Explore educational resources.
- **User Profile** – Manage student profile information.
- **Admin Dashboard** – Administrative interface and visual analytics.
- **Authentication UI** – Login, registration, and password recovery interfaces.

## 🛠️ Tech Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- JavaScript
- Tailwind CSS 4
- shadcn/ui
- Lucide React

### Tools & Platforms
- VS Code
- Git
- GitHub
- pnpm
- Netlify

## 📁 Project Structure

```text
skill-bridge-platform/
│
├── app/
│   ├── (app)/
│   │   ├── admin/
│   │   ├── chat/
│   │   ├── dashboard/
│   │   ├── exchange/
│   │   ├── explore/
│   │   ├── mentors/
│   │   ├── mentorship/
│   │   ├── notifications/
│   │   ├── profile/
│   │   ├── quiz/
│   │   └── resources/
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── admin/
│   ├── auth/
│   ├── chat/
│   ├── dashboard/
│   ├── exchange/
│   ├── explore/
│   ├── landing/
│   ├── layout/
│   ├── mentors/
│   ├── mentorship/
│   ├── notifications/
│   ├── profile/
│   ├── quiz/
│   ├── resources/
│   ├── shared/
│   └── ui/
│
├── hooks/
├── lib/
├── public/
├── services/
├── types/
│
├── package.json
├── pnpm-lock.yaml
├── next.config.mjs
└── tsconfig.json
```

## ⚙️ Installation & Setup

Follow these steps to run SkillBridge locally.

### 1. Clone the Repository

```bash
git clone https://github.com/PrabhakarRishaw/skill-bridge-platform.git
```

### 2. Navigate to the Project Directory

```bash
cd skill-bridge-platform
```

### 3. Install Dependencies

Make sure Node.js and pnpm are installed.

```bash
pnpm install
```

### 4. Start Development Server

```bash
pnpm dev
```

### 5. Open in Browser

```text
http://localhost:3000
```

## 🏗️ Production Build

To create an optimized production build:

```bash
pnpm build
```

To run the production server:

```bash
pnpm start
```

## 🚀 Deployment

The project is deployed using **Netlify** and connected to the GitHub repository.

Repository updates pushed to the `main` branch can trigger automatic deployments.

## 🎯 Project Objective

The main objective of SkillBridge is to encourage peer-to-peer learning among college students by creating an environment where they can share their knowledge, develop new skills, and learn collaboratively.

## 🔮 Future Improvements

- Backend API integration
- Database integration
- Secure authentication and authorization
- Real-time messaging
- Advanced skill-matching system
- Improved mentorship management
- Personalized learning recommendations

## 👨‍💻 Developer

**Rishaw Prabhakar**

- GitHub: https://github.com/PrabhakarRishaw
- Project: SkillBridge – Student Skill Exchange Platform

---

⭐ If you find this project interesting, consider giving it a star!
