# README - Project by Liuvys Perez

## Overview

Safe Contact Intake System is a reactive, accessibility-focused
contact form application built with React. It supports a safe,
privacy-conscious intake flow for users who need control over how
their information is shared and how they may be contacted.

The application is designed to demonstrate core full-stack
engineering principles including state management, serverless
form handling, secure environment variable usage, database
persistence, and responsive user interface design.

User input drives the entire interface, with validation,
submission feedback, and Safe Mode updates reflected through
React's rendering system.

---

## Features

- Accessible contact intake form with calm, user-centered messaging
- Toggleable Safe Mode that reduces visual noise and decorative styling
- Client-side validation before submission
- Server-side validation through a Netlify serverless function
- Honeypot anti-spam protection
- Supabase PostgreSQL persistence for submitted contact requests
- Clean frontend API calls through `/api/contact`
- Responsive design across all screen sizes

---

## Technical Notes

- Built with React 18 and Vite
- Styled with Tailwind CSS
- Functional components with Hooks (`useState`, `useMemo`, `useRef`)
- Controlled form inputs throughout the application
- Netlify Serverless Function handles backend submission logic
- Supabase client is used only on the server side
- Environment variables protect sensitive Supabase credentials
- WCAG 2.1 AA considerations include labels, focus states, semantic HTML, and `aria-live` feedback

---

## How to Use

1. Intake Page
    - View the Safe Contact Intake interface
    - Read privacy and control-focused guidance
    - Enable Safe Mode if a quieter display is preferred
2. Contact Preferences
    - Enter a name, initials, or preferred identifier
    - Choose email, phone call, text message, or no reply needed
    - Provide only the contact detail you want used
3. Safety Notes
    - Add safer times or instructions for contact if needed
    - Leave optional fields blank if they are not useful
4. Message
    - Enter the information you want to share
    - Review validation messages if any details need attention
5. Submission
    - Confirm you are ready to send the information
    - Click "Send safely"
    - View confirmation or a calm error message if submission cannot complete

---

## How to Run

1. Install dependencies: `npm install`
2. Start development server: `npm run dev`
3. Open in browser: `http://localhost:5173`

Or

1. Start Netlify Dev: `npm run dev:netlify`
2. Open in browser: `http://localhost:8888`
