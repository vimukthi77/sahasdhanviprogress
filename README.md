# Sahasdhanvi 350 MW Combined Cycle Power Plant
## Construction Progress Monitoring & Engineering Deliverable Management System

![Lakdhanavi Limited](public/images/company-logo.png)

A comprehensive, mission-critical industrial project management and 3D digital twin platform built for **Lakdhanavi Limited** to monitor the construction progress, engineering deliverables, procurement workflows, and commissioning milestones of the **Sahasdhanvi 350 MW Combined Cycle Power Plant (CCPP)**.

---

## 🏗️ System Architecture & Core Modules

The platform is engineered around **two distinct but seamlessly connected modules**:

### 🔹 Module A: Plant Construction Progress Monitoring
* **71 Numbered Equipment Packages**: Exact physical tracking of all 71 equipment packages and structures from the official Plot Plan (Gas Turbine, Steam Turbine, HRSG, Bypass Stack, Cooling Towers, Transformers, 220kV Switchyard, Fuel Tanks, Water Treatment, etc.).
* **Interactive 2D Plot Plan Site Map**: Interactive vector-mapped visual site plan (`/plant/plot-plan`) with real-time status color codes (Completed, In Progress, Delayed, Not Started) and click-to-inspect drawers.
* **Coordinate Calibration Center**: Visual admin tool (`/admin/plot-plan`) to click-and-save pin locations for all 71 plant packages with live coordinate persistence.
* **Photorealistic 3D Digital Twin & Construction Animation**: WebGL/Three.js digital twin (`/plant/3d-view` & Dashboard) featuring the coastal mountain terrain, ocean shoreline, cooling towers, stacks, pipe racks, and an interactive **5-Stage Ground-to-Build Construction Time-Lapse Animation** (Earthworks & Piling ➡️ Foundations ➡️ Structural Steel ➡️ Mechanical & Piping ➡️ Electrical & Commissioning) with live project progress sync.
* **Dynamic Weighted Progress Calculation**:
  $$\text{Package Progress} = (\text{Civil \%} \times 0.35) + (\text{Mechanical \%} \times 0.40) + (\text{Electrical \%} \times 0.25)$$
* **1,400+ Standardized Activities**: Granular WBS across Civil (excavation, rebar, concreting, curing, backfilling), Mechanical (rigging, alignment, piping, hydrotesting, insulation), and Electrical (cable pulling, termination, megger testing, cold/hot commissioning).
* **12-Stage Procurement Pipeline**: Tracking from Specification Finalized, RFQ, PO Issued, FAT Inspection, Shipped, Customs Cleared, to Site Delivery.

---

### 🔹 Module B: Engineering Document & Master Deliverable Management
* **Independent Document Tracking**: Strictly partitioned databases and workflows for Civil, Mechanical, and Electrical engineering deliverables.
* **Full Revision Lifecycle**: Seamless tracking of revisions from `Rev 0`, `Rev 1`, `Rev 2`, through `Rev 3+` with Transmittal Numbers (DTS), client feedback tracking, and approval statuses (Approved, Approved as Noted, Revise & Resubmit, Under Review).
* **Issued for Construction (IFC) Control**: Dedicated milestone gatekeeper ensuring only approved, signed drawings are marked IFC for site release.
* **Admin Excel Import Center**: Automated bulk ingestion (`/admin/import-deliverables`) of Master Deliverable Excel spreadsheets with dynamic column mapping, validation, error reporting, and exportable templates (`/api/deliverables/template`).

---

## 📊 Cross-Module Dashboards & Features

* **Executive Command Dashboard**: Instant birds-eye visibility of plant overall physical progress (29.2%), engineering deliverable completion (34.8%), department comparison charts, delayed critical path items, and interactive 3D hero mode.
* **Department Hubs**: Tailored departmental consoles for **Civil**, **Mechanical**, and **Electrical** disciplines.
* **Engineer Personal Workspace (`/my-work`)**: Action-oriented task dashboard for site engineers and discipline leads showing assigned activities, pending revisions, overdue items, and quick progress logging.
* **Comprehensive Reports & Analytics (`/reports`)**: Executive summaries, S-Curves, tabular equipment progress, one-click Excel (`.xlsx`) downloads, and formal printable executive reports.
* **Immutable Audit Trail**: Chronological logging of all progress changes, milestone completions, and percentage updates.

---

## 🛠️ Technology Stack

* **Framework**: Next.js 14 (App Router)
* **Language**: TypeScript
* **Database & ODM**: MongoDB Atlas / Mongoose
* **3D Engine**: Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`)
* **Styling & UI**: Tailwind CSS, Lucide React, Framer Motion
* **Data Visualization**: Recharts
* **Spreadsheet Processing**: SheetJS (`xlsx`)
* **Security & Auth**: JWT authentication, BCrypt password hashing, Role-Based Access Control (RBAC)

---

## 🚀 Getting Started

### 1. Prerequisites
* Node.js 18.x or 20.x installed
* MongoDB connection string (Atlas or local)

### 2. Installation
```bash
git clone https://github.com/vimukthi77/sahasdhanviprogress.git
cd sahasdhanviprogress
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory:
```env
MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.r9pzx4s.mongodb.net/powerplant_pm?retryWrites=true&w=majority"
JWT_SECRET="powerplant_super_secret_jwt_key_2026_industrial_security_lakdhanavi"
NEXT_PUBLIC_APP_NAME="Sahasdhanvi 350 MW Combined Cycle Power Plant"
```

### 4. Database Initialization & Seeding
To seed the MongoDB database with all 71 equipment packages, 1,491 standardized WBS activities, initial engineering deliverables, and default user roles:
```bash
node scripts/seed.mjs
```

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Production Build
```bash
npm run build
npm start
```

---

## 🔐 Role-Based Access Control & Default Logins

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Project Manager** | `pm@lakdhanavi.lk` | `Lakdhanavi@2026` | Full system access, approval authority, project configuration |
| **Plant Manager** | `plant.manager@lakdhanavi.lk` | `Lakdhanavi@2026` | Operational oversight, milestone reviews, executive reports |
| **Civil Lead** | `civil.lead@lakdhanavi.lk` | `Lakdhanavi@2026` | Civil construction packages, Civil master deliverables |
| **Mechanical Lead** | `mech.lead@lakdhanavi.lk` | `Lakdhanavi@2026` | Mechanical packages, piping, turbines, equipment deliverables |
| **Electrical Lead** | `elec.lead@lakdhanavi.lk` | `Lakdhanavi@2026` | Switchyard, transformers, cabling, electrical deliverables |
| **Site Engineer** | `site.engineer@lakdhanavi.lk` | `Lakdhanavi@2026` | Field progress entry, activity completion logging |
| **Planning Engineer** | `planning@lakdhanavi.lk` | `Lakdhanavi@2026` | S-curves, schedule variance, milestone management |
| **Doc Controller** | `doc.controller@lakdhanavi.lk` | `Lakdhanavi@2026` | Transmittals, Excel deliverable ingestion, revision logs |
| **Admin** | `admin@lakdhanavi.lk` | `Lakdhanavi@2026` | User administration, plot plan calibration, system settings |

*(Note: The login page includes one-click quick-switch buttons for convenient demonstration across all roles).*

---

## 📄 License & Proprietary Notice

Proprietary and confidential. Developed for **Lakdhanavi Limited** for the **Sahasdhanvi 350 MW Combined Cycle Power Plant Project**.
