# Roamora AI
A personalized travel itinerary planner. React + Vite frontend, Python FastAPI backend, Groq generation, optional Supabase authentication/storage and Unsplash destination photos.

## Run locally (Windows PowerShell)
Install Node.js 20+ and Python 3.11+. Open two terminals in this folder.

Terminal 1:
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env with your own Groq API key
.\.venv\Scripts\python -m uvicorn main:app --reload
```
Terminal 2:
```powershell
Copy-Item .env.example .env
npm install
npm run dev
```
Open http://localhost:5173. Without a Groq key, the app returns clearly labeled generic sample data, not AI output. Check the model identifier against your Groq account if generation fails. Never commit secret keys.

## Cloud features
Create a Supabase project, run supabase.sql in its SQL editor, configure email authentication and allowed redirect URLs, and enter the project URL and public anon key in the frontend .env. Local saves work without an account. Sign in to save new trips to the cloud and use Account > Load cloud trips to retrieve them. Optional Unsplash access key goes in backend/.env.

## Deployment
Render: Python web service, root directory backend, build command `pip install -r requirements.txt`, start command `uvicorn main:app --host 0.0.0.0 --port $PORT`. Set secret environment variables in Render. Vercel: import GitHub repository, Vite preset, set VITE_API_URL to Render URL and optional Supabase public configuration. Set FRONTEND_ORIGINS on Render to the exact Vercel origin. Add the Vercel URL to Supabase auth redirect settings. Public deployments need rate limiting/authentication for the generation endpoint before broad public use.

## Demo checklist
1. Enter a destination, dates, budget, group size and interests.
2. Generate a real AI itinerary with Groq configured.
3. Edit an activity and regenerate one day.
4. Save and reopen the trip, export JSON.
5. Demonstrate sign-in and cloud storage if configured.
6. Show the repository and explain React -> FastAPI -> Groq; Supabase stores trips.

## Limitations
Costs, routes and recommendations are estimates, not live bookings or verified route optimization. Group preferences are entered by one planner, not collaboratively edited in real time. No live pricing. Offline mode is a generic template. Deployment and external API testing require your own accounts and keys. The source was prepared from the visible project overview, not the unseen 24 task instructions.
