# Appointments → Google Sheets + Email (Apps Script)

The website has no server. Booking requests go from the visitor's browser to this
Google Apps Script, which runs on the clinic's Google account. It:

- adds a row to the **DENTFLOW – APPOINTMENT MANAGEMENT** sheet,
- blocks double-booking (the same doctor, date and time) and repeat requests from the same mobile number on the same date,
- emails the clinic about each new request, and emails the patient if they gave an address,
- emails the patient again when staff set **Appointment Status** to Confirmed, Rescheduled or Cancelled.

No passwords or API keys are stored in the website.

## One-time setup (about 10 minutes)

1. Sign in to the clinic's Google account. Create a new Google Sheet with any name. `setup()` renames it.
2. In the sheet, open **Extensions → Apps Script**. Delete the sample code and paste in all of `Code.gs`.
3. Check the `CONFIG` block at the top of the script: clinic email, phone, full address, website URL and doctor names. Click **Save**.
4. Choose `setup` from the function dropdown and click **Run**. Google asks for permissions (Sheets, Gmail send, triggers); allow them.
   This creates the **Appointments** tab, its 14 agreed columns plus *Assigned Doctor* and *Email Log*, the status dropdown and colours, and the edit trigger.
5. Click **Deploy → New deployment → Web app**:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**

   Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
6. Put that URL in the website build settings as `NEXT_PUBLIC_APPOINTMENT_ENDPOINT`, then rebuild and redeploy the site.

## Daily use for the reception team

- New requests arrive with status **Pending**, and an email reaches the clinic inbox.
- Call the patient. Then change the **Appointment Status** cell:
  - **Confirmed**: the patient gets a confirmation email and *Confirmation Date* is filled in.
  - **Rescheduled**: first change *Requested Date* (`YYYY-MM-DD`) and *Requested Time* (for example `4:30 PM`), then set the status. The patient gets the new time.
  - **Cancelled**: the patient gets a cancellation email and the slot opens again on the website.
  - **Approved, Completed, No Show**: these are only recorded; no email is sent.
- The *Email Log* column shows every email and whether it was sent.
- To re-send an email, select the row, open Apps Script and run `resendForSelectedRow`.
- Exports: **File → Download → Microsoft Excel / CSV**.

## Updating the script

After you edit `Code.gs`, go to **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**.
This keeps the URL the same, so the website does not need to change.

## Limits

- Gmail via Apps Script sends about **100 emails a day** on a free Gmail account and **1,500 a day** on Google Workspace.
- Emails are sent from the Google account that owns the script. To send from `appointments@yourdomain`, use a Google Workspace account on that domain.
- Only staff you share the sheet with can see patient data. Do not make the sheet public.
