# SIH Rural Education - Frontend (Demo)

## What is included
- React + Vite + Tailwind frontend scaffold
- Role-based routes: Admin / Teacher / Student
- Components: Resource upload, list, Chat UI and TTS helper

## Run locally
1. unzip the project
2. cd sih-frontend
3. npm install
4. npm run dev

Demo credentials: any username/password will navigate to role dashboard for demo purposes.

## Notes
- Replace API base URL in `src/services/api.js` with your backend endpoint when ready.
- ChatBox simulates LLM responses; connect to `/llm/query` or similar endpoint in backend later.
- For production use proper authentication and secure file uploads.
