# Remove the offensive wording from the staff alert email

## What I found
- The wording ("We are never going to help you" / "Suffer instead") is **not in the website code**. It was typed into the **Email settings editor on the /admin page** and saved on **24 Nov 2026 at 11:48**, by someone signed in with staff access.
- It only appears in the **staff alert email** (the one sent to the NHS inbox). It is **not** in the patient confirmation email, the Hotmail heads-up, the sign-in emails, or any custom template.
- I scanned every page of the website, all saved email wording, all custom templates and all stored enquiries for this and similar abusive words. **This one saved setting is the only place it exists.** Patients never received it.
- The same setting also still says "Kenton Pharmacy Clinic" in the footer and subheading, which is wrong for Chillingham Road alerts.

## What I'll do
1. Reset the staff alert wording back to the proper, neutral text:
   - Heading: "New enquiry received"
   - Intro: "A patient has submitted an enquiry through the website. Their details are below."
   - Subheading/footer: Newcastle Pharmacy Clinic (shared name)
2. Send one test alert to habib.jiwa2@nhs.net so you can see it is clean.
3. Add a simple **change history** to the email editor: every save records who changed it and when, shown in /admin, so if it happens again you know which account did it.
4. Recommend that every staff account (habib@pharmacy-clinic.com, habib.jiwa2@nhs.net, omarwmohammed@gmail.com) changes its password, since one of them was used to make this edit.

## Technical details
- Data fix: update `public.email_settings` row `settings->'newEnquiry'` (heading, intro, subheading, footer) via SQL.
- New table `email_settings_history` (settings_key, settings jsonb, changed_by uuid, changed_at) with staff-only RLS; insert from the save server function; list last 20 in the editor.
