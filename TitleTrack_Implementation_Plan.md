# TitleTrack – Law Office Service Progression Tracker

## 📋 Complete Implementation Plan (v2.0 — 100% Complete)

> **Para sa AI-assisted development:** I-follow ang plan na ito nang sunud-sunod.
> Bawat phase ay may sariling AI prompt na copy-paste ready.
> Huwag laktawan ang mga phase — bawat isa ay depende sa nauna.

---

## 🗂️ TABLE OF CONTENTS

1. [Project Overview](#project-overview)
2. [Tech Stack Summary](#tech-stack-summary)
3. [Design System](#design-system)
4. [Folder Structure](#folder-structure)
5. [Database Schema](#database-schema)
6. [Phase 0 – Project Setup](#phase-0--project-setup)
7. [Phase 1 – Supabase & Database](#phase-1--supabase--database)
8. [Phase 2 – Authentication System](#phase-2--authentication-system)
9. [Phase 3 – Layout & Navigation](#phase-3--layout--navigation)
10. [Phase 4 – Admin Dashboard](#phase-4--admin-dashboard)
11. [Phase 5 – Service Management](#phase-5--service-management)
12. [Phase 5.5 – Chat System](#phase-55--chat-system)
13. [Phase 6 – Client Portal](#phase-6--client-portal)
14. [Phase 6.5 – Appointments & Payments (Client)](#phase-65--appointments--payments-client)
15. [Phase 7 – Document Management](#phase-7--document-management)
16. [Phase 7.5 – Admin: Approve/Reject, Archive, Global Search](#phase-75--admin-approvereject-archive-global-search)
17. [Phase 8 – Realtime & Notifications](#phase-8--realtime--notifications)
18. [Phase 9 – QR Code System](#phase-9--qr-code-system)
19. [Phase 10 – Reports & Analytics](#phase-10--reports--analytics)
20. [Phase 10.5 – Staff Performance Reports](#phase-105--staff-performance-reports) ⭐ NEW
21. [Phase 11 – Admin Appointments Management](#phase-11--admin-appointments-management) ⭐ NEW
22. [Phase 12 – Profile Settings](#phase-12--profile-settings) ⭐ NEW
23. [Phase 13 – Polish & Production](#phase-13--polish--production)
24. [Dummy Data SQL](#dummy-data-sql)
25. [AI Prompt Templates](#ai-prompt-templates)
26. [Quota-Saving Tips](#quota-saving-tips)

---

## PROJECT OVERVIEW

**App Name:** TitleTrack
**Purpose:** Real-time legal service progression tracker for law offices
**Target Users:** Law office staff, lawyers, and their clients
**Core Value:** Clients can track their legal document processing (land titles, deeds, affidavits) in real time — like parcel tracking but for legal services.

### User Roles

| Role            | Access Level       | Key Capabilities                    |
| --------------- | ------------------ | ----------------------------------- |
| Super Admin     | Full system access | Manage all users, settings, billing |
| Lawyer/Admin    | Full office access | Create/manage cases, assign staff   |
| Staff/Secretary | Limited admin      | Update stages, upload docs, chat    |
| Client          | Read-only portal   | Track services, view docs, chat     |

---

## TECH STACK SUMMARY

```
Frontend:     React 18 + Vite + TypeScript
Styling:      Tailwind CSS + ShadCN UI
Animation:    Framer Motion
State:        Zustand + TanStack Query (React Query)
Routing:      React Router v6
Backend:      Supabase (Auth + PostgreSQL + Storage + Realtime)
QR Code:      qrcode.react
Icons:        Lucide React
Charts:       Recharts
PDF Export:   jsPDF + html2canvas
```

### Package Installation Commands

```bash
# Core
npm create vite@latest titletrack -- --template react-ts
cd titletrack
npm install

# UI & Styling
npm install tailwindcss @tailwindcss/vite
npm install @shadcn/ui
npx shadcn@latest init

# Core Libraries
npm install react-router-dom
npm install @supabase/supabase-js
npm install zustand
npm install @tanstack/react-query
npm install framer-motion
npm install lucide-react

# Features
npm install qrcode.react
npm install recharts
npm install jspdf html2canvas
npm install react-dropzone
npm install date-fns
npm install react-hot-toast

# ShadCN Components (run these one by one as needed)
npx shadcn@latest add button card input label
npx shadcn@latest add dialog sheet tabs badge
npx shadcn@latest add dropdown-menu avatar separator
npx shadcn@latest add table select textarea
npx shadcn@latest add progress skeleton toast
```

---

## DESIGN SYSTEM

> ⭐ I-setup ito BAGO magsimula ng kahit anong UI component. Ito ang basehan ng lahat ng design decisions.

### Brand Identity

```
App Name:     TitleTrack
Tagline:      "Your Legal Progress, Tracked in Real Time"
Personality:  Professional, Trustworthy, Modern, Clean
Inspiration:  Stripe (precision), Linear (minimalism), Notion (clarity)
```

### Color Palette

#### Primary Colors

```css
--color-primary: #c8102e; /* TitleTrack Red — main brand color */
--color-primary-dark: #a00d24; /* Hover state, deeper red */
--color-primary-light: #e8304a; /* Active state, lighter red */
--color-primary-50: #fff0f2; /* Very light red tint (backgrounds) */
--color-primary-100: #ffd6dc; /* Light red tint (badges, highlights) */
```

#### Neutral / Base Colors

```css
--color-white: #ffffff;
--color-gray-50: #f9fafb; /* Page background (light mode) */
--color-gray-100: #f3f4f6; /* Card backgrounds (light mode) */
--color-gray-200: #e5e7eb; /* Borders, dividers */
--color-gray-400: #9ca3af; /* Placeholder text */
--color-gray-600: #4b5563; /* Secondary text */
--color-gray-800: #1f2937; /* Primary text (light mode) */
--color-gray-900: #111827; /* Headings */
```

#### Dark Mode Colors

```css
--color-dark-bg: #0d0d0d; /* Page background (dark mode) */
--color-dark-surface: #161616; /* Card/panel background */
--color-dark-border: #2a2a2a; /* Borders in dark mode */
--color-dark-text: #f5f5f5; /* Primary text (dark mode) */
--color-dark-muted: #888888; /* Muted text (dark mode) */
```

#### Status Colors

```css
--color-pending: #d97706; /* Amber — pending */
--color-in-progress: #2563eb; /* Blue — in progress */
--color-on-hold: #ea580c; /* Orange — on hold */
--color-completed: #16a34a; /* Green — completed */
--color-cancelled: #6b7280; /* Gray — cancelled */
--color-delayed: #dc2626; /* Red — delayed */
```

### Typography

#### Font Family

```css
font-family: "Poppins", sans-serif;

/* Import in index.html or main.css: */
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap");
```

#### Type Scale

```css
/* Headings */
h1: font-size: 2.25rem (36px), font-weight: 700, letter-spacing: -0.02em
h2: font-size: 1.875rem (30px), font-weight: 600, letter-spacing: -0.01em
h3: font-size: 1.5rem (24px),   font-weight: 600
h4: font-size: 1.25rem (20px),  font-weight: 600
h5: font-size: 1.125rem (18px), font-weight: 500

/* Body */
body:       font-size: 0.9375rem (15px), font-weight: 400
small:      font-size: 0.875rem (14px),  font-weight: 400
xs:         font-size: 0.75rem (12px),   font-weight: 500 (labels, badges)

/* Special */
tracking-number: font-family: 'Courier New', monospace, font-weight: 700
```

### Glassmorphism Specs

```css
/* Light Mode Glass Card */
.glass-card-light {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow:
    0 4px 24px rgba(200, 16, 46, 0.08),
    0 1px 4px rgba(0, 0, 0, 0.06);
  border-radius: 16px;
}

/* Dark Mode Glass Card */
.glass-card-dark {
  background: rgba(22, 22, 22, 0.75);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 4px 24px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(200, 16, 46, 0.1);
  border-radius: 16px;
}

/* Stat Card with Red Accent (light mode) */
.stat-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-left: 3px solid #c8102e;
  box-shadow: 0 2px 16px rgba(200, 16, 46, 0.1);
  border-radius: 12px;
  padding: 24px;
}

/* Sidebar (dark mode) */
.sidebar-dark {
  background: rgba(13, 13, 13, 0.95);
  backdrop-filter: blur(20px);
  border-right: 1px solid rgba(200, 16, 46, 0.15);
}
```

### Tailwind Config (tailwind.config.ts)

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "sans-serif"],
        mono: ["Courier New", "monospace"],
      },
      colors: {
        primary: {
          DEFAULT: "#C8102E",
          dark: "#A00D24",
          light: "#E8304A",
          50: "#FFF0F2",
          100: "#FFD6DC",
        },
        dark: {
          bg: "#0D0D0D",
          surface: "#161616",
          border: "#2A2A2A",
          text: "#F5F5F5",
          muted: "#888888",
        },
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
        "3xl": "24px",
      },
      boxShadow: {
        glass: "0 4px 24px rgba(200, 16, 46, 0.08), 0 1px 4px rgba(0,0,0,0.06)",
        "glass-dark": "0 4px 24px rgba(0,0,0,0.4)",
        card: "0 2px 16px rgba(200, 16, 46, 0.10)",
        elevated: "0 8px 32px rgba(0, 0, 0, 0.12)",
      },
      backdropBlur: {
        glass: "12px",
      },
      animation: {
        "pulse-red": "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

### Component Design Tokens

```
Buttons:
  Primary:    bg-primary text-white hover:bg-primary-dark
  Secondary:  bg-primary-50 text-primary hover:bg-primary-100
  Ghost:      bg-transparent text-primary hover:bg-primary-50
  Danger:     bg-red-600 text-white hover:bg-red-700
  Border-radius: rounded-xl (12px)
  Font-weight:   600 (Poppins SemiBold)

Input Fields:
  Border:     border-gray-200 dark:border-dark-border
  Focus ring: ring-2 ring-primary/30
  Border-radius: rounded-xl

Status Badges:
  Border-radius: rounded-full
  Font-size:     12px, font-weight: 600
  Padding:       px-3 py-1

Cards:
  Light: glass-card-light
  Dark:  glass-card-dark
  Padding: p-6

Sidebar Width:
  Expanded:   260px
  Collapsed:  72px
  Mobile:     Full screen overlay
```

### AI Prompt to Use for Design System Setup

```
"Set up the Design System for TitleTrack.

1. Add Poppins font to index.html
2. Update tailwind.config.ts with custom colors, shadows, and keyframes
3. Create src/lib/utils.ts with cn(), formatDate(), formatCurrency(), getStatusColor(), getStatusLabel()
4. Create src/styles/globals.css with glass card classes and scrollbar styling

Brand: Red (#C8102E) and White. Font: Poppins. Professional legal-tech SaaS."
```

---

## FOLDER STRUCTURE

```
titletrack/
├── public/
│   └── logo.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── AdminLayout.tsx
│   │   │   └── ClientLayout.tsx
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── RoleGuard.tsx
│   │   ├── dashboard/
│   │   │   ├── StatsCard.tsx
│   │   │   ├── ActivityFeed.tsx
│   │   │   ├── RecentServices.tsx
│   │   │   └── DelayWarning.tsx
│   │   ├── services/
│   │   │   ├── ServiceCard.tsx
│   │   │   ├── ServiceForm.tsx
│   │   │   ├── StageUpdater.tsx
│   │   │   ├── TrackingTimeline.tsx
│   │   │   └── ServiceTable.tsx
│   │   ├── documents/
│   │   │   ├── DocumentUploader.tsx
│   │   │   ├── DocumentList.tsx
│   │   │   └── DocumentPreview.tsx
│   │   ├── notifications/
│   │   │   ├── NotificationBell.tsx
│   │   │   └── NotificationList.tsx
│   │   ├── qr/
│   │   │   └── QRCodeDisplay.tsx
│   │   ├── chat/
│   │   │   ├── ChatWindow.tsx
│   │   │   └── ChatMessage.tsx
│   │   ├── appointments/
│   │   │   ├── AppointmentForm.tsx
│   │   │   ├── AppointmentCalendar.tsx
│   │   │   ├── AppointmentCard.tsx
│   │   │   └── AppointmentDetail.tsx
│   │   ├── profile/
│   │   │   ├── AvatarUploader.tsx
│   │   │   ├── ProfileForm.tsx
│   │   │   ├── PasswordChangeForm.tsx
│   │   │   └── ThemeToggle.tsx
│   │   └── reports/
│   │       ├── RevenueChart.tsx
│   │       ├── ServiceChart.tsx
│   │       ├── StaffPerformanceChart.tsx
│   │       ├── StaffPerformanceTable.tsx
│   │       └── ReportExporter.tsx
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── Login.tsx
│   │   │   └── ForgotPassword.tsx
│   │   ├── admin/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Services.tsx
│   │   │   ├── ServiceDetail.tsx
│   │   │   ├── Clients.tsx
│   │   │   ├── Users.tsx
│   │   │   ├── Documents.tsx
│   │   │   ├── Reports.tsx
│   │   │   ├── Appointments.tsx
│   │   │   └── Settings.tsx
│   │   ├── client/
│   │   │   ├── ClientDashboard.tsx
│   │   │   ├── TrackService.tsx
│   │   │   ├── MyDocuments.tsx
│   │   │   ├── Appointments.tsx
│   │   │   ├── Payments.tsx
│   │   │   └── Profile.tsx
│   │   └── public/
│   │       └── TrackingLookup.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useServices.ts
│   │   ├── useNotifications.ts
│   │   ├── useRealtime.ts
│   │   ├── useDocuments.ts
│   │   ├── useAppointments.ts
│   │   ├── usePayments.ts
│   │   └── useChat.ts
│   ├── store/
│   │   ├── authStore.ts
│   │   ├── notificationStore.ts
│   │   └── uiStore.ts
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── queryClient.ts
│   │   └── utils.ts
│   ├── types/
│   │   └── index.ts
│   ├── constants/
│   │   └── index.ts
│   ├── App.tsx
│   └── main.tsx
├── .env.local
├── tailwind.config.ts
├── vite.config.ts
└── package.json
```

---

## DATABASE SCHEMA

### Complete SQL — Run this in Supabase SQL Editor

```sql
-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE user_role AS ENUM ('super_admin', 'lawyer', 'staff', 'client');

CREATE TYPE service_type AS ENUM (
  'land_title_transfer',
  'deed_of_sale',
  'estate_settlement',
  'tax_declaration_transfer',
  'affidavit_processing',
  'notarial_services',
  'land_registration'
);

CREATE TYPE service_status AS ENUM (
  'pending',
  'in_progress',
  'on_hold',
  'completed',
  'cancelled',
  'delayed'
);

CREATE TYPE stage_status AS ENUM ('pending', 'active', 'completed', 'skipped');

CREATE TYPE notification_type AS ENUM (
  'status_update',
  'appointment_reminder',
  'document_uploaded',
  'payment_reminder',
  'missing_requirement',
  'general'
);

CREATE TYPE appointment_status AS ENUM ('scheduled', 'completed', 'cancelled', 'rescheduled');

CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'partial', 'overdue', 'waived');

-- ============================================
-- PROFILES
-- ============================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'client',
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  notification_prefs JSONB DEFAULT '{"stage_update": true, "new_client": true, "payment": true, "appointment": true}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_email ON profiles(email);

-- ============================================
-- SERVICES
-- ============================================

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number TEXT UNIQUE NOT NULL,
  client_id UUID NOT NULL REFERENCES profiles(id),
  assigned_lawyer_id UUID REFERENCES profiles(id),
  assigned_staff_id UUID REFERENCES profiles(id),
  service_type service_type NOT NULL,
  status service_status DEFAULT 'pending',
  title TEXT NOT NULL,
  description TEXT,
  property_address TEXT,
  estimated_completion DATE,
  actual_completion DATE,
  total_amount DECIMAL(12, 2) DEFAULT 0,
  notes TEXT,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_services_client ON services(client_id);
CREATE INDEX idx_services_status ON services(status);
CREATE INDEX idx_services_tracking ON services(tracking_number);
CREATE INDEX idx_services_type ON services(service_type);

-- Auto-generate tracking number
CREATE OR REPLACE FUNCTION generate_tracking_number()
RETURNS TEXT AS $$
DECLARE
  result TEXT;
BEGIN
  result := 'TT-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 999999)::TEXT, 6, '0');
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SERVICE STAGES
-- ============================================

CREATE TABLE service_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  stage_order INT NOT NULL,
  stage_name TEXT NOT NULL,
  description TEXT,
  status stage_status DEFAULT 'pending',
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES profiles(id),
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_stages_service ON service_stages(service_id);
CREATE INDEX idx_stages_status ON service_stages(status);

-- ============================================
-- TRACKING HISTORY
-- ============================================

CREATE TABLE tracking_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  changed_by UUID NOT NULL REFERENCES profiles(id),
  action TEXT NOT NULL,
  old_value JSONB,
  new_value JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tracking_service ON tracking_history(service_id);
CREATE INDEX idx_tracking_created ON tracking_history(created_at DESC);

-- ============================================
-- DOCUMENTS
-- ============================================

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID REFERENCES services(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES profiles(id),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT,
  file_type TEXT,
  category TEXT,
  description TEXT,
  is_public BOOLEAN DEFAULT false,
  submission_status TEXT DEFAULT 'pending' CHECK (submission_status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_documents_service ON documents(service_id);
CREATE INDEX idx_documents_uploader ON documents(uploaded_by);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id),
  type notification_type DEFAULT 'general',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- ============================================
-- APPOINTMENTS
-- ============================================

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID REFERENCES services(id),
  client_id UUID NOT NULL REFERENCES profiles(id),
  staff_id UUID REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  appointment_date TIMESTAMPTZ NOT NULL,
  duration_minutes INT DEFAULT 60,
  location TEXT,
  status appointment_status DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_service ON appointments(service_id);

-- ============================================
-- CHATS
-- ============================================

CREATE TABLE chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id),
  message TEXT NOT NULL,
  attachment_url TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chats_service ON chats(service_id);
CREATE INDEX idx_chats_sender ON chats(sender_id);
CREATE INDEX idx_chats_created ON chats(created_at ASC);

-- ============================================
-- PAYMENTS
-- ============================================

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES profiles(id),
  amount DECIMAL(12, 2) NOT NULL,
  status payment_status DEFAULT 'pending',
  payment_method TEXT,
  reference_number TEXT,
  payment_date TIMESTAMPTZ,
  due_date DATE,
  notes TEXT,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_service ON payments(service_id);
CREATE INDEX idx_payments_client ON payments(client_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================
-- AUDIT LOGS
-- ============================================

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  table_name TEXT,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- ============================================
-- OFFICE SETTINGS
-- ============================================

CREATE TABLE office_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO office_settings (key, value) VALUES
('office_name', 'TitleTrack Law Office'),
('office_address', '2F Dela Cruz Building, Espana Blvd., Manila'),
('office_phone', '+63 2 8XXX XXXX'),
('office_email', 'info@titletrack.ph'),
('business_hours_open', '08:00'),
('business_hours_close', '17:00');

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracking_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE office_settings ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION get_user_role(user_id UUID)
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- PROFILES policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Staff and above can view all profiles"
  ON profiles FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can manage all profiles"
  ON profiles FOR ALL USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer')
  );

-- SERVICES policies
CREATE POLICY "Clients can view own services"
  ON services FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Staff can view all services"
  ON services FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Lawyer and above can manage services"
  ON services FOR ALL USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer')
  );
CREATE POLICY "Staff can update services"
  ON services FOR UPDATE USING (
    get_user_role(auth.uid()) = 'staff'
  );

-- NOTIFICATIONS policies
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Staff can insert notifications"
  ON notifications FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );

-- DOCUMENTS policies
CREATE POLICY "Clients can view their service documents"
  ON documents FOR SELECT USING (
    service_id IN (SELECT id FROM services WHERE client_id = auth.uid())
    OR is_public = true
  );
CREATE POLICY "Staff can view all documents"
  ON documents FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Staff can upload documents"
  ON documents FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
    OR auth.uid() = uploaded_by
  );

-- CHATS policies
CREATE POLICY "Service participants can view chats"
  ON chats FOR SELECT USING (
    service_id IN (SELECT id FROM services WHERE client_id = auth.uid())
    OR get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Service participants can insert chats"
  ON chats FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND (
      service_id IN (SELECT id FROM services WHERE client_id = auth.uid())
      OR get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
    )
  );

-- PAYMENTS policies
CREATE POLICY "Clients can view own payments"
  ON payments FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Staff can view all payments"
  ON payments FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );

-- OFFICE SETTINGS policies
CREATE POLICY "Authenticated can read settings"
  ON office_settings FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Super admin can update settings"
  ON office_settings FOR ALL USING (
    get_user_role(auth.uid()) = 'super_admin'
  );

-- ============================================
-- ENABLE REALTIME
-- ============================================

ALTER PUBLICATION supabase_realtime ADD TABLE services;
ALTER PUBLICATION supabase_realtime ADD TABLE service_stages;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE chats;
ALTER PUBLICATION supabase_realtime ADD TABLE tracking_history;

-- ============================================
-- DEFAULT STAGES FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION create_default_stages(service_id UUID, stype service_type)
RETURNS VOID AS $$
BEGIN
  IF stype = 'land_title_transfer' THEN
    INSERT INTO service_stages (service_id, stage_order, stage_name, description) VALUES
      (service_id, 1, 'Documents Submitted', 'Initial documents received and logged'),
      (service_id, 2, 'Verification Complete', 'All documents verified and validated'),
      (service_id, 3, 'BIR Processing', 'Bureau of Internal Revenue processing'),
      (service_id, 4, 'Assessors Office', 'Local Assessors Office processing'),
      (service_id, 5, 'Registry of Deeds', 'Registry of Deeds filing and registration'),
      (service_id, 6, 'Ready for Release', 'Document ready for client pickup');
  ELSIF stype = 'deed_of_sale' THEN
    INSERT INTO service_stages (service_id, stage_order, stage_name, description) VALUES
      (service_id, 1, 'Documents Submitted', 'Initial documents received'),
      (service_id, 2, 'Draft Review', 'Deed of Sale draft reviewed by lawyer'),
      (service_id, 3, 'Client Signing', 'Awaiting client signatures'),
      (service_id, 4, 'Notarization', 'Document notarized'),
      (service_id, 5, 'BIR Filing', 'Filed with Bureau of Internal Revenue'),
      (service_id, 6, 'Ready for Release', 'Completed and ready for release');
  ELSIF stype = 'affidavit_processing' THEN
    INSERT INTO service_stages (service_id, stage_order, stage_name, description) VALUES
      (service_id, 1, 'Documents Submitted', 'Affidavit request received'),
      (service_id, 2, 'Drafting', 'Affidavit being drafted by lawyer'),
      (service_id, 3, 'Client Review', 'Client reviewing draft'),
      (service_id, 4, 'Signing & Notarization', 'Signing and notarization'),
      (service_id, 5, 'Ready for Release', 'Completed affidavit ready for pickup');
  ELSE
    INSERT INTO service_stages (service_id, stage_order, stage_name, description) VALUES
      (service_id, 1, 'Documents Submitted', 'Documents received and logged'),
      (service_id, 2, 'Under Review', 'Under review by assigned lawyer'),
      (service_id, 3, 'Processing', 'Active processing stage'),
      (service_id, 4, 'Final Review', 'Final review and quality check'),
      (service_id, 5, 'Ready for Release', 'Completed and ready for release');
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STAFF PERFORMANCE VIEW
-- ============================================

CREATE OR REPLACE VIEW staff_performance AS
SELECT
  p.id, p.full_name, p.role, p.email, p.avatar_url,
  COUNT(DISTINCT s.id) FILTER (
    WHERE s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id
  ) AS total_assigned,
  COUNT(DISTINCT s.id) FILTER (
    WHERE (s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id)
    AND s.status = 'completed'
  ) AS total_completed,
  COUNT(DISTINCT s.id) FILTER (
    WHERE (s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id)
    AND s.status = 'delayed'
  ) AS total_delayed,
  ROUND(AVG(
    EXTRACT(DAY FROM (s.actual_completion::TIMESTAMPTZ - s.created_at))
  ) FILTER (
    WHERE (s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id)
    AND s.status = 'completed' AND s.actual_completion IS NOT NULL
  ), 1) AS avg_completion_days,
  COUNT(DISTINCT th.id) AS total_actions,
  MAX(th.created_at) AS last_active
FROM profiles p
LEFT JOIN services s ON s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id
LEFT JOIN tracking_history th ON th.changed_by = p.id
WHERE p.role IN ('lawyer', 'staff')
GROUP BY p.id, p.full_name, p.role, p.email, p.avatar_url;
```

---

## PHASE 0 – PROJECT SETUP

**Goal:** Working Vite + React + TypeScript + Tailwind project

### Steps

1. Run `npm create vite@latest titletrack -- --template react-ts`
2. Install all packages (see Tech Stack section)
3. Initialize ShadCN: `npx shadcn@latest init`
4. Create `.env.local`:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_APP_URL=http://localhost:5173
   ```
5. Create `src/lib/supabase.ts`
6. Set up Tailwind config

### AI Prompt to Use

```
"Create src/lib/supabase.ts for TitleTrack using @supabase/supabase-js.
Include typed database schema using TypeScript.
Export supabase client. Use VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY env vars."
```

---

## PHASE 1 – SUPABASE & DATABASE

**Goal:** Database ready, auth configured, storage buckets created

### Steps

1. Create Supabase project at supabase.com
2. Run the full SQL schema above
3. Enable Email Auth in Supabase dashboard
4. Create Storage buckets: `legal-documents` (private), `profile-avatars` (public), `receipts` (private)
5. Enable Realtime for required tables

### Checklist

- [ ] SQL schema executed successfully
- [ ] All tables created
- [ ] RLS enabled on all tables
- [ ] Realtime enabled
- [ ] Storage buckets created
- [ ] Auth email templates customized

---

## PHASE 2 – AUTHENTICATION SYSTEM

**Goal:** Login, registration, role-based redirect, protected routes

### Auth Flow

```
User visits app → Check Supabase session
No session → Login page
Login success → Fetch profile from profiles table
Check role:
  super_admin / lawyer → /admin/dashboard
  staff               → /admin/services
  client              → /client/dashboard
```

### Files to Build

| File                                     | Purpose                              |
| ---------------------------------------- | ------------------------------------ |
| `src/store/authStore.ts`                 | Zustand store for auth state         |
| `src/hooks/useAuth.ts`                   | Auth hook with login/logout/register |
| `src/pages/auth/Login.tsx`               | Login page                           |
| `src/pages/auth/ForgotPassword.tsx`      | Password reset page                  |
| `src/components/auth/ProtectedRoute.tsx` | Route guard                          |
| `src/components/auth/RoleGuard.tsx`      | Role-based access                    |

### AI Prompt to Use

```
"Build the complete authentication system for TitleTrack.

Stack: React + TypeScript + Supabase + Zustand + React Router v6

Create:
1. src/store/authStore.ts - Zustand store with user, profile, role state
2. src/hooks/useAuth.ts - login(), logout(), register(), resetPassword()
3. src/pages/auth/Login.tsx - Full login page with email/password, remember me, forgot password
4. src/components/auth/ProtectedRoute.tsx - Checks session, redirects to login
5. src/components/auth/RoleGuard.tsx - Checks role, redirects if unauthorized

Roles: super_admin, lawyer, staff, client
After login redirect: super_admin/lawyer → /admin/dashboard, staff → /admin/services, client → /client/dashboard"
```

---

## PHASE 3 – LAYOUT & NAVIGATION

**Goal:** Responsive sidebar, navbar, and role-based layouts

### Admin Sidebar Nav Items

```
Dashboard     /admin/dashboard
Services      /admin/services
Clients       /admin/clients
Documents     /admin/documents
Appointments  /admin/appointments
Reports       /admin/reports
Users         /admin/users        (super_admin only)
Settings      /admin/settings
```

### Client Sidebar Nav Items

```
My Dashboard  /client/dashboard
Track Service /client/track
My Documents  /client/documents
Appointments  /client/appointments
Payments      /client/payments
Profile       /client/profile
```

### AI Prompt to Use

```
"Build AdminLayout.tsx for TitleTrack.

Requirements:
- Responsive sidebar (collapsible on mobile, persistent on desktop)
- Dark mode support via Tailwind dark: classes
- Sidebar: logo, nav items with Lucide React icons, user avatar at bottom
- Navbar: search bar, notification bell (with badge), user avatar dropdown
- Framer Motion open/close animations
- Active route highlighting with NavLink
- Sidebar state in Zustand uiStore

Design: Poppins, red (#C8102E) accent on active items,
dark sidebar (#0D0D0D) with glass effect"
```

---

## PHASE 4 – ADMIN DASHBOARD

**Goal:** Overview page with stats, recent activity, analytics

### Stats Cards to Show

```
Total Clients       → COUNT from profiles where role='client'
Active Services     → COUNT from services where status='in_progress'
Pending Cases       → COUNT from services where status='pending'
Completed (Month)   → COUNT from services where completed this month
Total Revenue       → SUM from payments where status='paid'
Delayed Services    → COUNT from services where status='delayed'
```

### AI Prompt to Use

```
"Build the Admin Dashboard page for TitleTrack.

File: src/pages/admin/Dashboard.tsx

Include:
1. StatsCard - animated counter cards for 6 key metrics
2. RecentServices table - last 5 services with status badges
3. ActivityFeed - timeline of recent tracking_history entries
4. DelayWarning - list of services past estimated_completion
5. Upcoming Appointments widget - next 5 appointments (all clients)

Data via TanStack Query. Framer Motion stagger animation.
Recharts bar chart for monthly services."
```

---

## PHASE 5 – SERVICE MANAGEMENT

**Goal:** Full CRUD for services, stage management, tracking number generation

### Service Creation Flow

```
Admin clicks 'New Service'
  ↓ Multi-step form (3 steps)
  Step 1: Client + service type
  Step 2: Property details + deadline
  Step 3: Assign lawyer/staff + notes
  ↓ On submit:
  - Generate tracking number (TT-YYYY-XXXXXX)
  - Create service record
  - Auto-create default stages (create_default_stages function)
  - Send notification to client
```

### AI Prompt to Use

```
"Build the Service Management system for TitleTrack.

1. src/pages/admin/Services.tsx
   - DataTable: Tracking#, Client, Type, Status, Assigned To, Date, Actions
   - Search by tracking number or client name
   - Filter by: status, service_type, date range
   - 'New Service' button opens ServiceForm dialog

2. src/components/services/ServiceForm.tsx
   - Multi-step form (3 steps)
   - On submit: INSERT to services, call create_default_stages

3. src/components/services/StageUpdater.tsx
   - Shows all stages, admin marks complete with remarks
   - Updates tracking_history on stage change"
```

---

## PHASE 5.5 – CHAT SYSTEM

**Goal:** Real-time in-app messaging between client and law office per service case

### Chat Flow

```
Client opens service → clicks 'Message Staff'
ChatWindow opens (slide-in Sheet from right)
Loads chats WHERE service_id = current service
Supabase Realtime subscription on chats table
Both sides see new messages instantly
```

### AI Prompt to Use

```
"Build the real-time Chat System for TitleTrack.

1. src/hooks/useChat.ts
   - useMessages(serviceId): fetch chats ordered by created_at ASC
   - useSendMessage(): INSERT to chats
   - Supabase Realtime subscription on INSERT for service_id
   - Append to cache on new message (no refetch)

2. src/components/chat/ChatMessage.tsx
   - isOwn=true: right-aligned, bg-primary text-white
   - isOwn=false: left-aligned, bg-gray-100

3. src/components/chat/ChatInput.tsx
   - Auto-resize textarea, Enter to send, Shift+Enter for newline
   - Attach file via react-dropzone

4. src/components/chat/ChatWindow.tsx
   - ShadCN Sheet, 400px wide
   - Auto-scroll to bottom on new message
   - Date separator dividers"
```

---

## PHASE 6 – CLIENT PORTAL

**Goal:** Client-facing dashboard with real-time tracking timeline

### Tracking Timeline Component Spec

```
Vertical timeline (parcel-tracking style)
Each stage: name, status indicator, completion date, remarks
  pending   = gray circle
  active    = blue pulsing dot
  completed = green checkmark

Top section: tracking number, overall progress bar (X/N stages),
completion %, estimated date, assigned lawyer
```

### AI Prompt to Use

```
"Build the Client Portal for TitleTrack.

1. src/pages/client/ClientDashboard.tsx
   - Welcome header with client name
   - Active service cards (tracking#, current stage, progress %)
   - Quick actions: Track, View Documents, Chat
   - Upcoming appointments + recent notifications

2. src/components/services/TrackingTimeline.tsx
   - Vertical step timeline
   - Animated: completed = green check, current = pulsing blue
   - Overall progress bar at top
   - Supabase Realtime subscription (auto-update without refresh)

3. src/pages/public/TrackingLookup.tsx
   - No auth required (QR scan landing page)
   - Input field: enter tracking number
   - Shows read-only timeline if found"
```

---

## PHASE 6.5 – APPOINTMENTS & PAYMENTS (CLIENT)

**Goal:** Client-facing appointments calendar and payment history

### Client Appointments UI

```
Upcoming Appointments:
  Cards sorted by appointment_date ASC (status = 'scheduled')
  Each card: date/time, staff/lawyer, service, location, duration
  'Add to Calendar' → downloads .ics file

Past Appointments (collapsible):
  Completed (green badge), Cancelled (gray badge)
```

### Client Payments UI

```
Summary Cards: Total Billed | Total Paid | Balance Due (red if >0)

Payments Table:
  Service, Amount (₱), Due Date, Payment Date, Status badge, Receipt

Status badge colors:
  paid=green, pending=yellow, partial=blue, overdue=red, waived=gray

Filter tabs: All / Paid / Pending / Overdue
```

### AI Prompt to Use

```
"Build Client Appointments and Payments pages for TitleTrack.

APPOINTMENTS — src/pages/client/Appointments.tsx:
- Fetch appointments WHERE client_id = current user
- Separate: Upcoming (scheduled/rescheduled) and Past (completed/cancelled)
- AppointmentCard: date/time, staff name, linked service, location, duration
- 'Add to Calendar' generates .ics file using date-fns
- Supabase Realtime for new appointments
- Empty state: Calendar icon + message

PAYMENTS — src/pages/client/Payments.tsx:
- 3 summary cards: Total Billed, Total Paid, Balance Due
- Table: service name, amount (₱), due date, status badge, receipt download
- Filter tabs: All / Paid / Pending / Overdue
- Receipt: fetch signed URL from Supabase Storage"
```

---

## PHASE 7 – DOCUMENT MANAGEMENT

**Goal:** Secure file upload, preview, download via Supabase Storage

### AI Prompt to Use

```
"Build Document Management for TitleTrack.

1. src/components/documents/DocumentUploader.tsx
   - Drag-and-drop (react-dropzone), accepts PDF/JPG/PNG/DOCX max 10MB
   - Category selector: ID, Title, Receipt, Affidavit, Deed, Other
   - Upload progress bar
   - Uploads to Supabase Storage 'legal-documents'
   - Saves metadata to documents table

2. src/components/documents/DocumentList.tsx
   - Grid/list toggle, filter by category
   - Download → signed URL, Preview → DocumentPreview modal

3. src/components/documents/DocumentPreview.tsx
   - PDF: iframe render
   - Images: full image display
   - Other: download prompt"
```

---

## PHASE 7.5 – ADMIN: APPROVE/REJECT, ARCHIVE, GLOBAL SEARCH

**Goal:** Complete admin power features

### 7.5A — Approve / Reject Submissions

```
Admin reviews documents in ServiceDetail → Submissions tab
  ✅ APPROVE: submission_status='approved' → next stage active → notify client
  ❌ REJECT: dialog for reason → submission_status='rejected' → service='on_hold' → notify client
Both actions: INSERT to tracking_history
```

### 7.5B — Archive / Restore Services

```
Services list → ⋯ menu → 'Archive Service'
Sets is_archived=true → removed from active list
Archive tab shows grayed services with Restore button
Restore: is_archived=false
Logs to audit_logs table
```

### 7.5C — Global Search (Cmd+K)

```
Full-screen overlay, center modal, glass card dark
Searches: services (tracking#, title), profiles (name, email), documents (filename)
Results grouped by category, max 5 each
Keyboard navigation: arrow keys + Enter
Escape to close
```

### AI Prompt to Use

```
"Build three admin features for TitleTrack.

FEATURE 1 — SubmissionReviewer:
- Approve: UPDATE submission_status='approved' + notify client + tracking_history
- Reject: dialog for reason → UPDATE + notify + set service on_hold

FEATURE 2 — Archive System:
- Tab filter: Active / Archived / All
- Archive sets is_archived=true, logs to audit_logs
- Restore sets is_archived=false

FEATURE 3 — GlobalSearch (Cmd+K):
- Full-screen overlay, center modal, glass-card-dark
- Parallel search: services, profiles, documents
- Results grouped, keyboard nav, Escape to close
- Add to AdminLayout.tsx (always mounted)"
```

---

## PHASE 8 – REALTIME & NOTIFICATIONS

**Goal:** Live updates, notification bell, in-app notification center

### AI Prompt to Use

```
"Build Realtime and Notification system for TitleTrack.

1. src/hooks/useRealtime.ts
   - Supabase Realtime subscription for service_id
   - Listens to: service_stages and notifications INSERT/UPDATE
   - Invalidates TanStack Query cache on change

2. src/hooks/useNotifications.ts
   - Fetch notifications for current user (DESC order)
   - markAsRead(), markAllAsRead() mutations
   - Returns unread count

3. src/store/notificationStore.ts
   - Zustand store, push new notifications from Realtime channel
   - Triggers react-hot-toast on new notification

4. src/components/notifications/NotificationBell.tsx
   - Bell icon + red badge with unread count

5. src/components/notifications/NotificationList.tsx
   - Dropdown: icon, title, message, time ago
   - Click: mark read + navigate to action_url
   - 'Mark all read' button"
```

---

## PHASE 9 – QR CODE SYSTEM

**Goal:** QR code per service, scan to view tracking page

### Implementation

```
QR encodes: https://yourapp.com/track/{trackingNumber}
Scan → TrackingLookup page (no auth required)
Shows read-only service status and timeline
```

### AI Prompt to Use

```
"Build QRCodeDisplay for TitleTrack.

File: src/components/qr/QRCodeDisplay.tsx
Props: { trackingNumber: string, serviceTitle: string }

- QRCodeSVG from qrcode.react, encodes {VITE_APP_URL}/track/{trackingNumber}
- Shows tracking number text below QR
- 'Download QR' → converts SVG to PNG and downloads
- 'Print' → opens print dialog
- Clean card with service title

Include in ServiceDetail (admin) and ClientDashboard"
```

---

## PHASE 10 – REPORTS & ANALYTICS

**Goal:** Charts, statistics, and export functionality

### AI Prompt to Use

```
"Build Reports page for TitleTrack.

File: src/pages/admin/Reports.tsx

Tabs: [Overview] [Revenue] [Services] [Staff Performance]

Overview tab:
- Date range filter (this week / month / year / custom)
- Summary stats: total services, completed, revenue, avg completion days
- RevenueChart (Recharts BarChart — monthly revenue)
- ServiceChart (Recharts PieChart — breakdown by service_type)

Export:
- 'Export PDF' using jsPDF + html2canvas
- 'Export CSV' downloads CSV of table data"
```

---

## PHASE 10.5 – STAFF PERFORMANCE REPORTS ⭐ NEW

**Goal:** Track and display productivity metrics per staff member and lawyer

### Files to Build

| File                                               | Purpose                           |
| -------------------------------------------------- | --------------------------------- |
| `src/components/reports/StaffPerformanceChart.tsx` | Grouped bar chart per staff       |
| `src/components/reports/StaffPerformanceTable.tsx` | Detailed sortable breakdown table |

### What to Measure Per Staff

```
Services Assigned     → COUNT services WHERE assigned_lawyer_id OR assigned_staff_id = staff.id
Services Completed    → COUNT above WHERE status = 'completed'
Completion Rate (%)   → (Completed / Assigned) × 100
Avg Completion Days   → AVG(actual_completion - created_at) for completed services
Delayed Cases         → COUNT WHERE status = 'delayed'
Total Actions         → COUNT tracking_history WHERE changed_by = staff.id
Last Active           → MAX(tracking_history.created_at) WHERE changed_by = staff.id
```

### UI Layout

```
Tab: Reports → [Staff Performance]

Top Performer Cards (3 cards):
  🏆 Most Completed   → staff name + count
  ⚡ Fastest           → staff name + avg days
  📋 Most Active       → staff name + action count

StaffPerformanceChart (Recharts GroupedBarChart):
  X-axis: staff names
  Blue bar  = Total Assigned
  Green bar = Completed
  Red bar   = Delayed

StaffPerformanceTable (sortable by any column):
  Avatar+Name | Role | Assigned | Completed | Delayed |
  Completion Rate | Avg Days | Actions | Last Active

  Rate color: ≥80% = green, 50-79% = yellow, <50% = red

Export CSV button
```

### AI Prompt to Use

```
"Add Staff Performance Reports to TitleTrack's Reports page.

The staff_performance VIEW is already in the database schema SQL.

Step 1 — Create src/components/reports/StaffPerformanceChart.tsx:
- Recharts GroupedBarChart
- X-axis: staff full_name
- 3 bars per person: Assigned (blue #3B82F6), Completed (green #22C55E), Delayed (red #EF4444)
- Custom tooltip showing all metrics, ResponsiveContainer, animated on mount

Step 2 — Create src/components/reports/StaffPerformanceTable.tsx:
- Columns: Avatar+Name, Role badge, Assigned, Completed, Delayed,
  Completion Rate (%), Avg Days, Total Actions, Last Active
- Completion Rate cell: green if ≥80%, yellow if 50–79%, red if <50%
- Sortable columns (click header to toggle ASC/DESC)
- Export CSV button at top right

Step 3 — Update src/pages/admin/Reports.tsx:
- Add 4th tab: [Overview] [Revenue] [Services] [Staff Performance]
- Staff Performance tab:
  - 3 top performer summary cards (glass-card + red left border)
  - StaffPerformanceChart
  - StaffPerformanceTable
  - Data: supabase.from('staff_performance').select('*')

Design: Poppins, red (#C8102E) accents, glassmorphism cards, responsive."
```

---

## PHASE 11 – ADMIN APPOINTMENTS MANAGEMENT ⭐ NEW

**Goal:** Admin/Staff can create, view, edit, reschedule, and cancel client appointments

### Files to Build

| File                                                  | Purpose                          |
| ----------------------------------------------------- | -------------------------------- |
| `src/pages/admin/Appointments.tsx`                    | Calendar + list view, filter bar |
| `src/components/appointments/AppointmentForm.tsx`     | Create/edit form dialog          |
| `src/components/appointments/AppointmentCalendar.tsx` | Monthly grid calendar            |
| `src/components/appointments/AppointmentDetail.tsx`   | Right-side sheet with actions    |
| `src/hooks/useAppointments.ts`                        | Shared queries (admin + client)  |

### Admin Appointment Capabilities

```
✅ Create appointment for a client (linked to a service)
✅ View all appointments in calendar or list view
✅ Edit appointment details
✅ Reschedule → status='rescheduled' + notify client
✅ Cancel → require reason + notify client
✅ Mark as completed
✅ Filter by: date range / client / staff / status
✅ Send reminder notification to client
```

### Appointment Form Fields

```
Linked Service:   Dropdown (tracking# + client name)
Client:           Auto-filled from selected service
Title:            Text input
Description:      Textarea
Date & Time:      Date picker + time picker
Duration:         30 min / 1 hr / 1.5 hr / 2 hr / Custom
Assigned Staff:   Dropdown (lawyer or staff)
Location:         Text input
Notes:            Internal notes (not visible to client)
```

### Calendar View Spec

```
Monthly grid, 7 columns (Mon–Sun)
Day cells show colored pills per appointment:
  scheduled   = blue pill
  completed   = green pill
  rescheduled = orange pill
  cancelled   = gray pill
Click pill → AppointmentDetail sheet from right
Prev/Next month + Today button
```

### Reschedule & Cancel Flows

```
RESCHEDULE:
  Dialog → new date + time (required) + optional reason
  UPDATE appointments SET appointment_date=new, status='rescheduled'
  INSERT notification to client: "Your appointment has been rescheduled to [date]."
  INSERT to tracking_history

CANCEL:
  Dialog → reason (required, min 10 chars)
  UPDATE appointments SET status='cancelled'
  INSERT notification: "Your appointment on [date] has been cancelled. Reason: [reason]"
  INSERT to tracking_history
```

### AI Prompt to Use

```
"Build Admin Appointments Management for TitleTrack.

1. src/pages/admin/Appointments.tsx
   - Toggle: [📅 Calendar View] [📋 List View]
   - 'New Appointment' button → AppointmentForm dialog
   - Filter bar: search by client/title, status filter, staff filter, date range

2. src/components/appointments/AppointmentForm.tsx
   - Fields: linked service (dropdown with tracking# + client name),
     title, description, date+time pickers, duration dropdown,
     assigned staff dropdown, location, internal notes
   - On submit: INSERT appointments, INSERT notification to client,
     INSERT to tracking_history for linked service
   - Edit mode: pre-fills data, UPDATE on submit

3. src/components/appointments/AppointmentCalendar.tsx
   - Monthly grid calendar built with date-fns
   - Colored pills per appointment per day (blue/green/orange/gray)
   - Click pill → opens AppointmentDetail ShadCN Sheet
   - Prev/Next month + Today navigation

4. src/components/appointments/AppointmentDetail.tsx
   - ShadCN Sheet sliding from right
   - Shows: title, client, date/time, staff, location, description, status, notes
   - Actions: Edit | Reschedule | Mark Complete | Cancel | Send Reminder
   - Reschedule: dialog with new date+time → UPDATE + notify client
   - Cancel: dialog with reason → UPDATE + notify client

5. src/hooks/useAppointments.ts
   - useAppointments(filters): fetch with optional filters
   - useCreateAppointment(): mutation
   - useUpdateAppointment(): mutation
   - useCancelAppointment(reason): UPDATE + notification
   - useRescheduleAppointment(newDate): UPDATE + notification
   All mutations: INSERT to tracking_history if serviceId exists

Also add 'Upcoming Appointments' widget to admin Dashboard.tsx:
   Shows next 5 appointments (all clients), sorted by date ASC
   Columns: date/time, client name, title, assigned staff
   'View All' link → /admin/appointments

Design: Poppins, red (#C8102E), glassmorphism, calendar pills colored by status."
```

---

## PHASE 12 – PROFILE SETTINGS ⭐ NEW

**Goal:** All users update profile/avatar/preferences. Super Admin manages office-wide settings.

### Files to Build

| File                                            | Purpose                         |
| ----------------------------------------------- | ------------------------------- |
| `src/pages/client/Profile.tsx`                  | Client profile settings page    |
| `src/pages/admin/Settings.tsx`                  | Admin/Super Admin settings page |
| `src/components/profile/AvatarUploader.tsx`     | Avatar upload with preview      |
| `src/components/profile/ProfileForm.tsx`        | Reusable profile edit form      |
| `src/components/profile/PasswordChangeForm.tsx` | Change password + strength bar  |
| `src/components/profile/ThemeToggle.tsx`        | Light / Dark / System toggle    |

### Profile Fields (All Users)

```
Personal Info:  Full Name, Phone (+63 9XX XXX XXXX), Address
Avatar:         Upload to 'profile-avatars/{user_id}/avatar.jpg'
Security:       Current Password + New Password + Confirm Password
Preferences:    Light / Dark / System theme toggle
```

### Admin Settings Tabs

```
[My Profile]    Reuses ProfileForm + AvatarUploader
[System]        Office name, address, phone, email, business hours (super_admin only)
[Notifications] Toggle switches for notification_prefs JSONB column
[Security]      PasswordChangeForm + active sessions
```

### Password Strength Indicator

```
Criteria:
  ✓ At least 8 characters
  ✓ Contains uppercase letter
  ✓ Contains number
  ✓ Contains special character (!@#$%^&*)

Weak (1-2 met)  → red bar 33%
Fair (3 met)    → yellow bar 66%
Strong (4 met)  → green bar 100%
```

### Client Profile Page Layout

```
Left column (1/3):  Avatar, AvatarUploader button, full name, role badge, member since
Right column (2/3): Tabs → [Personal Info] [Security] [Preferences]
  Personal Info:  ProfileForm (full_name, phone, address) + Save button
  Security:       PasswordChangeForm with strength indicator
  Preferences:    ThemeToggle (☀️ Light | 🌙 Dark | 💻 System)
```

### AI Prompt to Use

```
"Build Profile Settings for TitleTrack.

The office_settings table and notification_prefs column are already in the database schema SQL.

1. src/components/profile/AvatarUploader.tsx
   - Current avatar or initials placeholder
   - Click/drag to upload (react-dropzone, max 2MB, JPG/PNG only)
   - Client-side preview before saving
   - Upload to: 'profile-avatars/{user_id}/avatar.jpg'
   - UPDATE profiles SET avatar_url = public URL

2. src/components/profile/ProfileForm.tsx
   - Fields: full_name, phone, address
   - On submit: UPDATE profiles table
   - Success toast: 'Profile updated!'
   - Reusable by client Profile and admin Settings

3. src/components/profile/PasswordChangeForm.tsx
   - Fields: current_password, new_password, confirm_password
   - Strength bar below new_password:
     Criteria: ≥8 chars, uppercase, number, special char
     Weak = red 33%, Fair = yellow 66%, Strong = green 100%
   - On submit: supabase.auth.updateUser({ password: newPassword })

4. src/components/profile/ThemeToggle.tsx
   - 3 toggle buttons: ☀️ Light | 🌙 Dark | 💻 System
   - Applies Tailwind 'dark' class to <html> element
   - Saves to localStorage + Zustand uiStore.theme
   - Reads system preference on first load

5. src/pages/client/Profile.tsx
   - Two-column layout (avatar left, tabs right)
   - Tabs: Personal Info | Security | Preferences
   - Uses ProfileForm, AvatarUploader, PasswordChangeForm, ThemeToggle

6. src/pages/admin/Settings.tsx
   - Tabs: My Profile | System | Notifications | Security
   - My Profile: ProfileForm + AvatarUploader
   - System (super_admin only): form for office_settings table
   - Notifications: toggle switches per key in notification_prefs JSONB (auto-save on toggle)
   - Security: PasswordChangeForm

Design: Poppins, red (#C8102E) accents, glassmorphism, two-column layout."
```

---

## PHASE 13 – POLISH & PRODUCTION

**Goal:** Loading states, empty states, error handling, final touches

### Checklist

- [ ] Skeleton loaders on all data-loading sections
- [ ] Empty states with illustrations for empty lists
- [ ] Error boundaries for failed fetches
- [ ] Test all Realtime subscriptions
- [ ] Test RLS policies (log in as each role)
- [ ] Mobile responsiveness audit (375px, 768px, 1280px)
- [ ] Dark mode audit (all components)
- [ ] Performance: React.lazy() for page-level code splitting
- [ ] Global search finalized
- [ ] Deployment to Vercel

### AI Prompt to Use

```
"Add skeleton loaders and empty states to TitleTrack.

1. src/components/ui/SkeletonCard.tsx - Card skeleton for dashboard stats
2. src/components/ui/SkeletonTable.tsx - Table skeleton (5 rows)
3. src/components/ui/EmptyState.tsx - Reusable: icon, title, description, optional action button

Empty states needed for:
- Services list, Documents list, Notifications (all caught up), Chat (start conversation)

Add React.lazy() + Suspense for all page components in App.tsx.
Add global error boundary component."
```

---

## DUMMY DATA SQL

> ⭐ Run this AFTER the main schema SQL.
> **Important:** Replace UUID values with real UUIDs from your Supabase auth.users.

### Step 1: Create Test Auth Accounts First

```
superadmin@titletrack.com   password: Admin@1234
lawyer@titletrack.com       password: Admin@1234
staff@titletrack.com        password: Admin@1234
client1@titletrack.com      password: Client@1234
client2@titletrack.com      password: Client@1234
client3@titletrack.com      password: Client@1234
```

### Step 2: Insert Sample Profiles

```sql
INSERT INTO profiles (id, role, full_name, email, phone, address) VALUES
('11111111-0000-0000-0000-000000000001', 'super_admin', 'Ricardo Santos', 'superadmin@titletrack.com', '+63 917 100 0001', 'Manila, Philippines'),
('11111111-0000-0000-0000-000000000002', 'lawyer', 'Atty. Maria Dela Cruz', 'lawyer@titletrack.com', '+63 917 100 0002', 'Makati City, Philippines'),
('11111111-0000-0000-0000-000000000003', 'staff', 'Anna Reyes', 'staff@titletrack.com', '+63 917 100 0003', 'Quezon City, Philippines'),
('22222222-0000-0000-0000-000000000001', 'client', 'Jose Andres Buenaventura', 'client1@titletrack.com', '+63 917 200 0001', '123 Rizal St., Antipolo City, Rizal'),
('22222222-0000-0000-0000-000000000002', 'client', 'Carmen Villanueva', 'client2@titletrack.com', '+63 917 200 0002', '456 Mabini Ave., Pasig City, Metro Manila'),
('22222222-0000-0000-0000-000000000003', 'client', 'Roberto Magsaysay Jr.', 'client3@titletrack.com', '+63 917 200 0003', '789 Luna Rd., Caloocan City, Metro Manila');
```

### Step 3: Insert Sample Services

```sql
INSERT INTO services (
  id, tracking_number, client_id, assigned_lawyer_id, assigned_staff_id,
  service_type, status, title, description, property_address,
  estimated_completion, total_amount, notes
) VALUES
('aaaaaaaa-0000-0000-0000-000000000001', 'TT-2024-001234',
  '22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000003',
  'land_title_transfer', 'in_progress', 'Land Title Transfer – Buenaventura Property',
  'Transfer of TCT No. 123456 from deceased parent to heirs',
  'Lot 12, Block 5, Phase 2, Villa Antipolo Subd., Antipolo City, Rizal',
  '2024-03-15', 25000.00, 'Client has submitted all original documents. BIR processing ongoing.'),

('aaaaaaaa-0000-0000-0000-000000000002', 'TT-2024-002891',
  '22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000003',
  'deed_of_sale', 'pending', 'Deed of Sale – Villanueva Residential Lot',
  'Notarization and BIR filing for a 300sqm residential lot',
  '99 Sampaguita St., Better Living Subd., Parañaque City',
  '2024-02-28', 18500.00, 'Awaiting original copy of TCT from seller.'),

('aaaaaaaa-0000-0000-0000-000000000003', 'TT-2024-003456',
  '22222222-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000003',
  'affidavit_processing', 'completed', 'Affidavit of Loss – Land Title',
  'Preparation and notarization of Affidavit of Loss for TCT No. 789012',
  'N/A', '2024-01-20', 3500.00, 'Completed. Document released to client on Jan 20, 2024.'),

('aaaaaaaa-0000-0000-0000-000000000004', 'TT-2024-004789',
  '22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000003',
  'estate_settlement', 'delayed', 'Estate Settlement – Santos Family Property',
  'Extrajudicial settlement of estate with 3 heirs.',
  'Various properties in Antipolo City and Tanay, Rizal',
  '2024-02-01', 75000.00, 'Delayed due to missing BIR eCAR. Follow up with BIR RDO 32.'),

('aaaaaaaa-0000-0000-0000-000000000005', 'TT-2024-005123',
  '22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000003',
  'tax_declaration_transfer', 'on_hold', 'Tax Declaration Transfer – Villanueva Commercial Property',
  'Transfer of Tax Declaration from seller to buyer',
  '21 Comercio Bldg., Shaw Blvd., Mandaluyong City',
  '2024-03-01', 8000.00, 'On hold — missing notarized SPA.');
```

### Step 4: Insert Sample Stages

```sql
INSERT INTO service_stages (service_id, stage_order, stage_name, description, status, completed_at, completed_by, remarks) VALUES
('aaaaaaaa-0000-0000-0000-000000000001', 1, 'Documents Submitted', 'Initial documents received', 'completed', '2024-01-10 09:00:00+08', '11111111-0000-0000-0000-000000000003', 'All required documents received.'),
('aaaaaaaa-0000-0000-0000-000000000001', 2, 'Verification Complete', 'Documents verified', 'completed', '2024-01-15 14:30:00+08', '11111111-0000-0000-0000-000000000002', 'No discrepancies found.'),
('aaaaaaaa-0000-0000-0000-000000000001', 3, 'BIR Processing', 'BIR processing', 'active', NULL, NULL, 'Filed at BIR RDO 32. Estimated 15-20 working days.'),
('aaaaaaaa-0000-0000-0000-000000000001', 4, 'Assessors Office', 'Assessors Office processing', 'pending', NULL, NULL, NULL),
('aaaaaaaa-0000-0000-0000-000000000001', 5, 'Registry of Deeds', 'Registry of Deeds', 'pending', NULL, NULL, NULL),
('aaaaaaaa-0000-0000-0000-000000000001', 6, 'Ready for Release', 'Document ready for pickup', 'pending', NULL, NULL, NULL);

INSERT INTO service_stages (service_id, stage_order, stage_name, description, status) VALUES
('aaaaaaaa-0000-0000-0000-000000000002', 1, 'Documents Submitted', 'Initial documents received', 'active'),
('aaaaaaaa-0000-0000-0000-000000000002', 2, 'Draft Review', 'Deed of Sale draft reviewed', 'pending'),
('aaaaaaaa-0000-0000-0000-000000000002', 3, 'Client Signing', 'Awaiting client signatures', 'pending'),
('aaaaaaaa-0000-0000-0000-000000000002', 4, 'Notarization', 'Document notarized', 'pending'),
('aaaaaaaa-0000-0000-0000-000000000002', 5, 'BIR Filing', 'Filed with BIR', 'pending'),
('aaaaaaaa-0000-0000-0000-000000000002', 6, 'Ready for Release', 'Ready for release', 'pending');

INSERT INTO service_stages (service_id, stage_order, stage_name, description, status, completed_at, completed_by, remarks) VALUES
('aaaaaaaa-0000-0000-0000-000000000003', 1, 'Documents Submitted', 'Request received', 'completed', '2024-01-05 09:00:00+08', '11111111-0000-0000-0000-000000000003', 'Client reported loss of title.'),
('aaaaaaaa-0000-0000-0000-000000000003', 2, 'Drafting', 'Affidavit drafted', 'completed', '2024-01-08 11:00:00+08', '11111111-0000-0000-0000-000000000002', 'Draft completed and reviewed.'),
('aaaaaaaa-0000-0000-0000-000000000003', 3, 'Client Review', 'Client reviewing draft', 'completed', '2024-01-10 15:00:00+08', '11111111-0000-0000-0000-000000000003', 'Client approved.'),
('aaaaaaaa-0000-0000-0000-000000000003', 4, 'Signing & Notarization', 'Signed and notarized', 'completed', '2024-01-18 10:00:00+08', '11111111-0000-0000-0000-000000000002', 'Notarized by Atty. Dela Cruz.'),
('aaaaaaaa-0000-0000-0000-000000000003', 5, 'Ready for Release', 'Ready for pickup', 'completed', '2024-01-20 09:00:00+08', '11111111-0000-0000-0000-000000000003', 'Released. Client signed receiving copy.');
```

### Step 5: Insert Sample Notifications

```sql
INSERT INTO notifications (user_id, service_id, type, title, message, is_read, action_url) VALUES
('22222222-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'status_update',
 'BIR Processing Started', 'Your land title transfer is now being processed at BIR. Estimated: 15-20 working days.', false, '/client/track/TT-2024-001234'),
('22222222-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000004', 'missing_requirement',
 'Action Required: Missing Document', 'Your estate settlement is on hold. Please submit the BIR eCAR for the Tanay property.', false, '/client/track/TT-2024-004789'),
('22222222-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000002', 'status_update',
 'Service Received', 'We have received your Deed of Sale request. We will contact you for next steps.', true, '/client/track/TT-2024-002891'),
('22222222-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000005', 'missing_requirement',
 'Documents Rejected – Action Needed', 'Tax Declaration Transfer on hold. Assessors Office requires a notarized SPA.', false, '/client/track/TT-2024-005123'),
('22222222-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000003', 'status_update',
 'Service Completed! 🎉', 'Your Affidavit of Loss is ready for pickup. Office hours: Mon-Fri, 8AM-5PM.', true, '/client/track/TT-2024-003456');
```

### Step 6: Insert Sample Appointments

```sql
INSERT INTO appointments (service_id, client_id, staff_id, title, description, appointment_date, duration_minutes, location, status) VALUES
('aaaaaaaa-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002',
 'Initial Consultation – Land Title Transfer', 'Review of submitted documents and timeline discussion.',
 '2024-01-10 10:00:00+08', 60, 'TitleTrack Law Office, 2F Dela Cruz Bldg., Espana Blvd., Manila', 'completed'),

('aaaaaaaa-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002',
 'Estate Settlement – Heirs Meeting', 'Joint meeting with all heirs to sign the Extrajudicial Settlement.',
 '2024-03-05 14:00:00+08', 120, 'TitleTrack Law Office, 2F Dela Cruz Bldg., Espana Blvd., Manila', 'scheduled'),

('aaaaaaaa-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000003',
 'Document Submission Follow-up', 'Client to bring original TCT and IDs for Deed of Sale.',
 '2024-02-15 09:30:00+08', 30, 'TitleTrack Law Office, 2F Dela Cruz Bldg., Espana Blvd., Manila', 'scheduled');
```

### Step 7: Insert Sample Payments

```sql
INSERT INTO payments (service_id, client_id, amount, status, payment_method, reference_number, payment_date, due_date, notes) VALUES
('aaaaaaaa-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001',
 12500.00, 'paid', 'GCash', 'GC-2024-00112', '2024-01-10 09:30:00+08', '2024-01-10', 'Downpayment 50%.'),
('aaaaaaaa-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001',
 12500.00, 'pending', NULL, NULL, NULL, '2024-03-15', 'Remaining balance. Due upon release.'),
('aaaaaaaa-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000002',
 18500.00, 'pending', NULL, NULL, NULL, '2024-02-28', 'Full fee. Payable upon pickup.'),
('aaaaaaaa-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000003',
 3500.00, 'paid', 'Cash', 'CASH-2024-0120', '2024-01-20 10:00:00+08', '2024-01-20', 'Paid in full.'),
('aaaaaaaa-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000001',
 37500.00, 'paid', 'Bank Transfer', 'BT-2024-00234', '2024-01-08 14:00:00+08', '2024-01-08', 'Downpayment 50%.'),
('aaaaaaaa-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000001',
 37500.00, 'overdue', NULL, NULL, NULL, '2024-02-01', 'Balance overdue. Waiting for BIR eCAR.'),
('aaaaaaaa-0000-0000-0000-000000000005', '22222222-0000-0000-0000-000000000002',
 8000.00, 'pending', NULL, NULL, NULL, '2024-03-01', 'Full fee payable upon completion.');
```

### Step 8: Insert Sample Chat Messages

```sql
INSERT INTO chats (service_id, sender_id, message, is_read) VALUES
('aaaaaaaa-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001',
 'Good morning Atty. Just checking on the status of our land title transfer. Any updates from BIR?', true),
('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002',
 'Good morning Mr. Buenaventura! We filed with BIR last January 15. They said 15-20 working days. We will follow up this week and update you immediately.', true),
('aaaaaaaa-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001',
 'Thank you Atty. Please let me know if you need any additional documents from my end.', true),
('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000003',
 'Good afternoon! Just a reminder — we will need the original Deed of Sale when you visit next week for the Assessors Office step.', false);
```

### Step 9: Insert Sample Tracking History

```sql
INSERT INTO tracking_history (service_id, changed_by, action, old_value, new_value, notes) VALUES
('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000003',
 'STAGE_COMPLETED', '{"stage": "Documents Submitted", "status": "active"}', '{"stage": "Documents Submitted", "status": "completed"}', 'All original documents verified and accepted.'),
('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002',
 'STAGE_COMPLETED', '{"stage": "Verification Complete", "status": "active"}', '{"stage": "Verification Complete", "status": "completed"}', 'No discrepancies. Proceeding to BIR.'),
('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000003',
 'STAGE_STARTED', '{"stage": "BIR Processing", "status": "pending"}', '{"stage": "BIR Processing", "status": "active"}', 'Filed at BIR RDO 32. OR No. 2024-00892.'),
('aaaaaaaa-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000002',
 'STATUS_CHANGED', '{"status": "in_progress"}', '{"status": "delayed"}', 'Delayed due to missing BIR eCAR. Client notified.'),
('aaaaaaaa-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000003',
 'STATUS_CHANGED', '{"status": "in_progress"}', '{"status": "on_hold"}', 'Assessors Office rejected. Missing notarized SPA.');
```

---

## AI PROMPT TEMPLATES

### Template 1: New Component

```
"Build [ComponentName] for TitleTrack.

File: src/components/[folder]/[ComponentName].tsx

Context: [Brief description]
Used in: [which pages]

Props:
- [propName]: [type] — [description]

Features:
1. [feature 1]
2. [feature 2]

Data: Fetches from Supabase [table] using TanStack Query
Design: [design notes]"
```

### Template 2: New Page

```
"Build [PageName] page for TitleTrack.

File: src/pages/[role]/[PageName].tsx
Accessed by: [roles]

Content:
1. [section 1]
2. [section 2]

Data requirements:
- Fetch [X] from [table]
- Filter by: [conditions]

Uses existing components: [Component1], [Component2]"
```

### Template 3: Bug Fix

```
"In TitleTrack, [ComponentName] has this issue: [describe problem]

Current code:
[paste relevant code]

Fix: [describe expected behavior]"
```

---

## QUOTA-SAVING TIPS

| Tip                                                 | Savings    |
| --------------------------------------------------- | ---------- |
| Build one component per conversation turn           | High       |
| Reference existing code by filename, not by pasting | High       |
| Use Claude Projects so context persists             | Very High  |
| Ask for TypeScript types all at once in Phase 0     | Medium     |
| Combine small related components in one prompt      | Medium     |
| Ask for SQL first (text, low tokens) before UI      | Medium     |
| Keep prompts under 200 words                        | Low-Medium |

### Recommended Session Order (Updated — 16 Sessions)

```
Session 1:  Phase 0 + Design System
Session 2:  Phase 1 (Supabase DB Schema + Dummy Data SQL)
Session 3:  Phase 2 (Auth)
Session 4:  Phase 3 (Layout — Sidebar, Navbar)
Session 5:  Phase 4 (Admin Dashboard)
Session 6:  Phase 5 (Service Management)
Session 7:  Phase 5.5 (Chat System)
Session 8:  Phase 6 (Client Portal)
Session 9:  Phase 6.5 (Appointments + Payments — Client)
Session 10: Phase 7 (Documents)
Session 11: Phase 7.5 (Approve/Reject + Archive + Global Search)
Session 12: Phase 8 (Realtime + Notifications)
Session 13: Phase 9 + Phase 10 (QR + Reports)
Session 14: Phase 10.5 (Staff Performance Reports) ⭐ NEW
Session 15: Phase 11 (Admin Appointments Management) ⭐ NEW
Session 16: Phase 12 (Profile Settings) ⭐ NEW
Session 17: Phase 13 (Polish + Production)
```

---

## QUICK REFERENCE

### Service Status Colors

```
pending     → yellow  (#EAB308)
in_progress → blue    (#3B82F6)
on_hold     → orange  (#F97316)
completed   → green   (#22C55E)
cancelled   → gray    (#6B7280)
delayed     → red     (#EF4444)
```

### Tracking Number Format

```
TT-{YEAR}-{6-digit-random}
Example: TT-2024-048291
```

### Default Stage Sets

```
Land Title Transfer:  6 stages (Documents → BIR → Assessor → Registry → Release)
Deed of Sale:         6 stages (Documents → Draft → Signing → Notarization → BIR → Release)
Affidavit:            5 stages (Request → Drafting → Review → Signing → Release)
Others:               5 stages (generic flow)
```

---

_Last updated: 2026 | TitleTrack Implementation Plan v2.0 — 100% Complete_
_Phases added: 10.5 Staff Performance, 11 Admin Appointments, 12 Profile Settings_
