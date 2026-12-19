
# Accessly

### Your community. Your voice. Your Accessly.

**Accessly is a civic technology platform that helps residents across Kwara State report community problems and connects their complaints with the relevant public authorities. Its AI assistant, Lumi, helps residents turn their reports into clear, structured complaints.**

**[Explore the Live Demo](https://accessly-beryl.vercel.app)** | **[View Repository](https://github.com/ojoadewaleiyanda-rgb/Accessly)**

---

## The Problem

Residents regularly encounter community problems such as damaged roads, blocked drainage, poor waste disposal and broken streetlights. However, reporting these issues can be difficult when people do not know how to structure a complaint or identify the appropriate public authority.

This creates a communication gap between communities and the institutions responsible for public service delivery.

## The Solution

Accessly provides a digital platform where residents can report community problems and receive AI assistance in preparing structured complaints.

Its AI assistant, **Lumi**, guides residents through the reporting process, gathers relevant details and helps prepare complaints for review and submission.

Accessly aims to make communication between residents and public institutions more accessible and organised.

## Key Features

- **Lumi AI Assistant:** Conversational guidance for reporting community problems and preparing structured complaints.
- **Complaint Reporting:** Residents can describe issues, provide relevant details and review complaints before submission.
- **Location Assistance:** Manual location entry and GPS-assisted location identification.
- **Complaint Tracking:** Unique reference numbers allow residents to retrieve their submitted complaint records.
- **Public Office Suggestions:** Guidance on potentially relevant government offices based on the reported issue.

## How It Works

1. A resident describes a problem in their community.
2. Lumi helps organise the information and prepare a complaint.
3. The resident reviews and approves the complaint.
4. The complaint is submitted and stored with a unique reference number.
5. The resident can retrieve the complaint using that reference.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js, React, TypeScript | Application development |
| Groq API (GPT-OSS 120B) | Powers Lumi |
| Appwrite | Complaint database |
| Nodemailer and Gmail SMTP | Email workflow |
| OpenStreetMap Nominatim | Location assistance |
| GitHub and Vercel | Version control and deployment |

### AI Development Tools

- Cline
- OpenRouter
- Qwen3-Coder
- ChatGPT

## Future Vision

Accessly aims to become a stronger communication bridge between communities and public institutions across all 16 LGAs of Kwara State.

We envision future collaboration with relevant Kwara State Government ministries, departments and agencies to facilitate direct complaint routing, official acknowledgement, improved communication and better visibility into community concerns.

Inspired by Kwara State's strides in innovation and technology-driven development, Accessly seeks to contribute to a more connected and responsive civic ecosystem.

## Current Development Status

Accessly is live and supports AI-assisted complaint preparation, complaint submission, storage, email functionality and reference-based retrieval.

Direct government integration, official institutional acknowledgement and monitoring of government responses remain future development priorities.

## Getting Started

### Requirements

- Node.js
- npm
- Appwrite project and database
- Groq API key
- Gmail SMTP credentials

### Installation

Clone the repository:

```bash
git clone https://github.com/ojoadewaleiyanda-rgb/Accessly.git
cd Accessly
npm install
```

Create a `.env.local` file in the project root:

```env
GROQ_API_KEY=
APPWRITE_ENDPOINT=
APPWRITE_PROJECT_ID=
APPWRITE_DATABASE_ID=
APPWRITE_API_KEY=
GMAIL_USER=
GMAIL_APP_PASSWORD=
```

Add your credentials and run:

```bash
npm run dev
```

Open http://localhost:3000.

**Never commit your `.env.local` file or expose your API keys.**

---

## Project Links

- **Live Demo:** https://accessly-beryl.vercel.app
- **GitHub:** https://github.com/ojoadewaleiyanda-rgb/Accessly

---

**Built for communities. Designed to strengthen public institutions.**

*Your community. Your voice. Your Accessly.*
