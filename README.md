# Kokoro Journal

Initialize and configure this project so that all backend systems, authentication, and features run 100% identically to the existing codebase with zero UI, design, or logic regressions:

The app's name/ project's name is gonna be "Kokoro Journal"

and the address is gonna be "https://kokoro-journal.lovable.app/"

also preserve the pink cherry blossom flower logo too

1. Authentication: Ensure Lovable Cloud Authentication is active with Managed Google Sign-In enabled, allowing users to sign in with Google seamlessly.

2. Database & Schema: Ensure Lovable Cloud database is active and that all required tables and RLS policies match src/integrations/supabase/types.ts (journal_entries, app_settings, mood_playlists, profiles, push_subscriptions).

3. Web Push Notifications: Generate a fresh, valid VAPID keypair. Set VAPID_PRIVATE_KEY in project secrets and update VAPID_PUBLIC_KEY in src/lib/reminders.ts with the new public key.

4. Secrets Request: Open the secure project secrets form to prompt me for:

   - GEMINI_API_KEY (for AI journal reflections and summaries)

   - YOUTUBE_API_KEY (optional, for custom YouTube music search)

5. Preserve Everything: Do not modify any UI layout, fonts, notepad lines, styling, music player logic, or existing features. Confirm that the full project builds and passes without errors.

btw my gemini api key starts from "AQ."

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://kokoro-journal.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bf5672aa-c08b-42ee-83e8-8945ed7079ad).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
