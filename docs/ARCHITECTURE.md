# S.D. City Public School — System Architecture Blueprint

> **Client:** S.D. City Public School (SDCPS), Chintpurni Road, Adamwal, Hoshiarpur, Punjab – 146001
> **Affiliation:** CBSE `1630882` (Valid till 2030) · School Code `20858`
> **Design System:** Academic Heritage Editorial ("Quiet Academic Luxury")

---

## 1. High-Level Architecture

```mermaid
flowchart TD
    subgraph Public["Public Web Experience (Editorial Frontend)"]
        Home["index.html — Editorial Home & Live Notice Ledger"]
        StorePub["js/store.js — Data Repository Adapter"]
        Home --> StorePub
    end

    subgraph Admin["School Admin CMS Console (/admin)"]
        CMS["admin.html — Notices, Exams & School Info Studio"]
        Auth["Auth Gate (Demo Role Switcher / Production JWT)"]
        CMS --> Auth
        CMS --> StoreAdm["js/store.js — Write / Publish / Export"]
    end

    subgraph DataLayer["Swappable Persistence Layer"]
        Seed["data/site-data.json (Real sdcpschool.in Seed)"]
        Local["Client Adapter (localStorage + JSON Export/Import)"]
        API["Production REST API / Firebase Firestore / Supabase"]
        Storage["Object Storage (PDF Notices, Date Sheets, CBSE Certs)"]
    end

    StorePub --> Local
    StoreAdm --> Local
    Seed --> Local
    Local -.->|"Single-file swap"| API
    API --> Storage
```

---

## 2. Folder Structure

```text
/sd-city-public-school
├── index.html                  # Public editorial site (dynamic hydration)
├── styles.css                  # Core design tokens & Academic Heritage CSS
├── app.js                      # Public interactions, modals & dynamic rendering
├── admin.html                  # School Admin CMS Portal (Notices, Exams, Info)
├── admin.css                   # Matching editorial styles for CMS Console
├── admin.js                    # CRUD logic, live preview, JSON export/import
├── js/
│   └── store.js                # Repository adapter (swap Local <-> REST/Firestore)
├── data/
│   └── site-data.json          # Canonical real seed data from sdcpschool.in
├── assets/                     # Bespoke architectural photography
│   ├── hero-campus.jpg
│   ├── courtyard-pavilion.jpg
│   ├── library-atelier.jpg
│   └── science-atelier.jpg
└── docs/
    └── ARCHITECTURE.md         # This blueprint
```

---

## 3. Content & Database Schema

Every entity currently scattered across static HTML pages on `sdcpschool.in` maps cleanly to a structured collection:

### `school_profile` (Singleton)
| Field | Type | Source / Example |
|---|---|---|
| `name` | string | `"S.D. City Public School"` |
| `motto` | string | `"From Good to Great"` |
| `affiliation_no` | string | `"1630882"` |
| `affiliation_valid_till` | string | `"2030"` |
| `school_code` | string | `"20858"` |
| `phone` | string | `"+91 62397 45592"` |
| `email` | string | `"sdcity_school@hotmail.com"` |
| `address` | string | `"Chintpurni Road, Adamwal, Hoshiarpur – 146001, Punjab"` |
| `admission_session` | string | `"2027–28"` |
| `admissions_open` | boolean | `true` |
| `principal_name` | string | `"Ms. Anita Saini"` |
| `principal_qualification` | string | `"M.A., M.Ed."` |
| `stats` | object | `{ totalTeachers: 95, pgt: 13, tgt: 31, prt: 35, ratio: "1:28", classrooms: 75, labs: 7, campusAreaSqm: "54,683.14" }` |

### `notices` (Collection — Admin Managed)
| Field | Type | Description |
|---|---|---|
| `id` | string | Unique identifier (`NTC-2026-01`) |
| `title` | string | Headline shown in the Notice Ledger |
| `category` | enum | `"Notice" \| "Urgent" \| "Holiday" \| "Circular" \| "Event"` |
| `wing` | string | `"All Wings" \| "Pre-Primary" \| "Primary" \| "Middle" \| "Senior Secondary"` |
| `date` | ISO date | Publish date |
| `summary` | string | Short concise body text |
| `pdf_url` | string? | Optional uploaded PDF attachment |
| `pinned` | boolean | Pins notice to the top of the ledger |
| `published` | boolean | Draft vs. Live toggle |

### `exams` (Collection — Admin Managed)
| Field | Type | Description |
|---|---|---|
| `id` | string | Unique identifier (`EXM-2027-01`) |
| `title` | string | e.g., `"Class X & XII Pre-Board Date Sheet"` |
| `grades` | string | `"Grades X & XII"` |
| `start_date` | ISO date | Exam commencement date |
| `status` | enum | `"Upcoming" \| "Schedule Live" \| "Completed"` |
| `notes` | string | Reporting time, hall instructions, or result remark |
| `pdf_url` | string? | Optional downloadable date sheet PDF |
| `published` | boolean | Controls visibility on the public site |

### `cbse_disclosures` (Collection)
Mirrors all official Appendix IX sections from `sdcpschool.in/cbse-corner.html`:
- Affiliation Letter, Society Registration, NOC, RTE, Building Safety, Fire Safety, Self Affidavit, Sanitation Certificate
- Fee Structure, Academic Calendar, SMC/PTA List, Last 3-Year Board Results
- Infrastructure metrics & YouTube inspection link

### `enquiries` (Collection — Form Submissions)
Stores parent admission enquiry submissions from the public Admissions Concierge form, viewable inside the Admin Console in production.

---

## 4. Recommended Admin Roles (Production)

| Role | Permissions |
|---|---|
| **Super Admin / Principal** | Full access: School info, notices, exams, CBSE documents, enquiries, user management |
| **Office Desk / Clerk** | Publish/edit notices, holidays, circulars, gallery albums, and view enquiries |
| **Exam Controller** | Create/update exam schedules, upload date sheets, and update board result highlights |

---

## 5. Production Backend Upgrade Path

Because all reads and writes pass through [`js/store.js`](../js/store.js), upgrading from the interactive browser demo to a live multi-user backend requires **zero changes** to the UI templates:

- **Option A — Google Cloud / Firebase (Recommended for Speed & Zero Ops):** Firestore collections (`notices`, `exams`, `school_profile`, `enquiries`), Firebase Auth for school admins, Cloud Storage for PDF date sheets and CBSE certificates.
- **Option B — Node.js / Express + PostgreSQL + S3:** Standard REST endpoints (`GET /api/bootstrap`, `POST /api/notices`, `PATCH /api/notices/:id`, `DELETE /api/notices/:id`, `PUT /api/profile`).
