# Our Little New Year Adventure

## Put it online (no installing)
1. supabase.com > New project (free). Wait until it's ready.
2. SQL Editor > New query > paste all of supabase-setup.sql > Run (once).
3. Project Settings > API: copy the Project URL and the anon/publishable key.
4. Open ready-to-upload/config.js in a text editor (Notepad is fine), paste both between the quotes, save.
   Never paste the secret or service_role key.
5. Sign in at netlify.com, then drag the ready-to-upload FOLDER onto app.netlify.com/drop.
6. Open your link. The "Saved on this device only" banner should be gone.

## Rehearse without spoiling it
Add ?test to the end of your link. Test uploads are saved separately.
Give her the link WITHOUT ?test.

## Before you give it to her
- Upload a test photo in ?test on your phone, then check it shows on another phone.
- Video: MP4 (H.264), under 50 MB. 720p is a good size. Play it on her phone type.
- Optional song: put an MP3 named venus.mp3, hong-kong.mp3 and shinobi.mp3 in ready-to-upload, then upload the folder again.
- Hide the gifts: behind the TV, and under the bed.

## Good to know
- Anyone who has the link can see and change your memories. Share it only with her.
- The secret message stays on the device where it's typed. Use "Save as file" to keep it.
- Free Supabase projects pause after about a week without use. To revisit later,
  open supabase.com and restore the project.

## Editing the code (optional, needs Node.js)
Text and activities are in src/App.jsx. Put your keys in public/config.js too,
then: npm install, npm run dev, npm run build (upload the dist folder).
