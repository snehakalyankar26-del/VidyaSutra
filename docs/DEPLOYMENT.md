# VidyaSutra Deployment Guide

## 1. Live Netlify Production

VidyaSutra is deployed live on Netlify with Edge Security Headers and Serverless Functions:

- **Production App:** [https://vidyasutra-edu.netlify.app](https://vidyasutra-edu.netlify.app)
- **Health Check:** [https://vidyasutra-edu.netlify.app/health](https://vidyasutra-edu.netlify.app/health)
- **Adaptive Tutor Endpoint:** `POST https://vidyasutra-edu.netlify.app/api/tutor`
- **Insights Endpoint:** `POST https://vidyasutra-edu.netlify.app/api/insights`

Redeploy from the repository root:

```bash
npx netlify deploy --prod --dir=public --functions=netlify/functions
```

## 2. Google Cloud Run / Docker

```bash
docker build -t vidyasutra:latest .
docker run -p 3000:3000 -e NODE_ENV=production -e GEMINI_API_KEY=your_key vidyasutra:latest
```

Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL=gemini-2.5-flash`) in Google Cloud Run or Netlify environment variables to enable live Gemini Socratic tutoring while preserving automatic offline fallback.
