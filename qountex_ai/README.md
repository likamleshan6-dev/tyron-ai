# Qountex AI — starter

A responsive AI chat interface with subject areas: Sports, Technology, Fashion, Agriculture and Education.

## Deploy on Vercel
1. Import this repository into Vercel.
2. Add environment variables in Project Settings → Environment Variables:
   - `AI_API_KEY` — secret API key from your chosen AI provider
   - `AI_MODEL` — model identifier your provider supports
   - `AI_BASE_URL` — API base URL (optional; defaults to `https://api.openai.com/v1`)
3. Redeploy.

## Accounts (Supabase Auth)
1. Create a Supabase project and enable Email authentication.
2. In `script.js`, replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_KEY`.
   The anon key is designed for browser use; never put the service-role key in this file.
3. Set email confirmation preferences in Supabase Auth as desired.

## Notes
- AI chat API keys are server-side in Vercel Environment Variables, not in the browser.
- Chat history is currently stored in the browser's local storage. It is not cloud-synced or private account storage yet.
- This starter calls an OpenAI-compatible `/chat/completions` endpoint. Check your provider's compatibility and model naming.
- This does not include live web search, live sports data, or a model training dataset. Those require separate integrations.
