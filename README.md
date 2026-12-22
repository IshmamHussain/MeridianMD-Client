# MeridianMD Client — Specialist Care That Feels Human

**MeridianMD** (built for Assignment-10_CAT_0001) connects patients with BMDC-verified medical specialists, private clinics, and diagnostic centers—featuring real-time non-colliding appointment slots, Google Gemini AI symptom triage matched to live specialists, Stripe Checkout payments, downloadable PDF invoices & digital prescriptions, and three role-based dashboards.

## Links
- **Live Site:** https://meridian-md-client.vercel.app
- **Live API:** https://meridian-md-server.vercel.app
- **Client Repository:** https://github.com/IshmamHussain/MeridianMD-Client
- **Server Repository:** https://github.com/IshmamHussain/MeridianMD-Server

## Demo Credentials
| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@caresync.com` | `Admin@1234` |
| **Specialist / Operator** | `doctor@caresync.com` | `Doctor@1234` |
| **Patient / User** | `patient@caresync.com` | `Patient@1234` |

## Key Features
- **Public Discovery:** Animated Hero search banner, dynamic Featured Medical Specialists, interactive Department explorer, 4-step workflow, Trust Metrics + Patient Testimonial slider, Clinics & Departments directory, About Us, and Contact page with interactive OpenStreetMap & support ticket submission.
- **Compound Search & Pagination (`/specialists`):** Multi-field filtering by keyword, department, city/location, min/max consultation fee, and consultation mode (`In-Person` / `Online`) with sorting and server-side pagination.
- **MeridianMD AI Health Assistant (`/ai-assistant`):** Google Gemini-powered symptom triage with urgency indicators, clinical safety disclaimers, care preparation tips, and live clickable specialist recommendations fetched from MongoDB.
- **BetterAuth + Google OAuth + Role-Based Portals:**
  - **Patient Portal (`/dashboard/patient`):** Appointment tracking (`Pending`, `Confirmed`, `In-Progress`, `Completed`, `Cancelled`), real-time pending cancellation, Stripe checkout, Payment History with PDF Invoices, Digital Prescription PDF downloads, Consultation Reviews, and Saved Specialists Wishlist.
  - **Specialist / Operator Portal (`/dashboard/operator`):** Schedule & Slot manager (overlap-proof, session-injected metadata), Patient Queue with symptom logs, attendance, status progression, Digital Prescription builder, Clinical Profile + ImgBB license upload, and MongoDB Aggregation Analytics charts.
  - **Admin Control Center (`/dashboard/admin`):** Doctor license document inspection, Approve/Reject & verification badge toggling, Suspend/Reactivate accounts, User Role & Department management, Global Revenue & Top Specialties charts, and Stripe Transaction Audit.
- **Distinction Extras:** Persistent Light & Dark mode theme toggle, downloadable PDF Consultation Invoices & Digital Prescriptions (`jsPDF`), and optimistic Saved Specialists wishlist.

## Local Setup
```bash
npm install
cp .env.example .env.local
# Ensure NEXT_PUBLIC_API_URL points to your running MeridianMD-Server (default http://localhost:5000)
npm run dev
```
