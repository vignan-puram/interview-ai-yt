# Interview AI demo

Based on [interview-ai-yt by Ankur Prajapati](https://github.com/ankurdotio/interview-ai-yt). The upstream backend declares ISC in its package metadata.

The public demo uses only built-in fictional candidates and job descriptions for Gemini. Gemini generation is available to adults connecting from India. Account credentials are used for authentication and never enter AI prompts.

Deploy as a Docker web service on Render Free. Set `MONGO_URI` to an Atlas Free database URI, `GOOGLE_GENAI_API_KEY` to an unpaid Gemini project key, and `JWT_SECRET` to a random value of at least 32 characters. Set `APP_ORIGIN` to the exact Render HTTPS origin, without a trailing slash. Use `/healthz` for the health check. Add the service's documented outbound IP ranges to Atlas Network Access and use a database user scoped to the app database.

For local development, install dependencies with `npm ci` in both directories. Set the backend environment in `Backend/.env`. Start the backend with `npm start` and the frontend with `npm run dev` in their respective directories.
