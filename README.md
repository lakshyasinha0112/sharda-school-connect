# Sharda University – School Connect Touchscreen Portal

A futuristic, touch-friendly static website for the School Coordinators & Counsellors Meet. The Psychometric Assessment form submits school interest and preferred dates to a private Google Sheet through Google Apps Script.

## Project files

- `index.html` – all portal screens and the school interest form
- `styles.css` – responsive visual design
- `app.js` – navigation, validation, kiosk timeout and form submission
- `Code.gs` – Google Apps Script endpoint that writes to Google Sheets

## Part A — Create the Google Sheet

1. Sign in to the Google account that should own the registration data.
2. Create a blank Google Sheet named **Sharda School Assessment Registrations**.
3. Copy the spreadsheet ID from its URL. For a URL like  
   `https://docs.google.com/spreadsheets/d/1AbC...XYZ/edit`, the ID is the part between `/d/` and `/edit`.
4. Keep this Sheet private. Do not publish it to the web or share it publicly.

## Part B — Deploy the Google Apps Script

1. In the Sheet, select **Extensions → Apps Script**.
2. Remove the starter code and paste all contents of `Code.gs`.
3. Replace `PASTE_YOUR_GOOGLE_SHEET_ID_HERE` with the spreadsheet ID copied above.
4. Save the project. Give it a name such as **Sharda School Connect Backend**.
5. Click **Deploy → New deployment**.
6. Select the gear icon / deployment type **Web app**.
7. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
8. Click **Deploy** and complete Google's authorisation prompts.
9. Copy the Web app URL. It should look like  
   `https://script.google.com/macros/s/DEPLOYMENT_ID/exec`

> Important: “Anyone” allows the public event kiosk to submit a form without signing in. The spreadsheet itself remains private. Anyone with the endpoint URL can attempt to submit data, so keep the URL out of public posts and review the Sheet after the event. The script validates fields and includes a basic honeypot on the form, but it is not an enterprise anti-spam system.

## Part C — Connect the website to Google Sheets

1. Open `app.js`.
2. Find this line near the top:
   ```js
   const GOOGLE_SCRIPT_URL = "PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";
   ```
3. Replace the placeholder with your deployed `/exec` URL. Keep the quotation marks.
4. Save the file.

The form uses a cross-origin `no-cors` POST because GitHub Pages and Apps Script are different origins. Browsers do not expose the Apps Script response to this page. The portal displays its confirmation after the browser completes the send operation; verify the first live test in the Google Sheet before the event.

## Part D — Publish using GitHub Pages

1. Sign in to GitHub and create a new repository, e.g. `sharda-school-connect`.
2. Choose **Public** if using GitHub Free Pages for a public repository. Do not upload the private Google Sheet or any personal registration data to GitHub.
3. Upload `index.html`, `styles.css`, and `app.js` to the repository root. `Code.gs` and `README.md` may also be included; they contain no credentials once configured, but you can keep `Code.gs` in Apps Script only if preferred.
4. Open repository **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch `main`, folder `/ (root)`, then Save.
7. Wait for the Pages deployment to complete. Your site will be available at:
   `https://YOUR-GITHUB-USERNAME.github.io/sharda-school-connect/`

## Part E — Test before event day

1. Open the published website on a laptop or the touchscreen.
2. Go to **Psychometric Assessment**.
3. Submit a test entry using a real reachable phone number and a future date.
4. Open the Google Sheet and confirm that a new row appears in **Assessment Requests**.
5. Delete the test row if appropriate.
6. Test the other home-screen modules and check that the layout fits the panel.

### If the form is not saving

- Confirm that the Apps Script URL in `app.js` ends in `/exec`, not `/dev`.
- Confirm the Apps Script deployment access is **Anyone** and execution is **Me**.
- If you edit `Code.gs` after deployment, create a new version via **Deploy → Manage deployments → Edit → New version → Deploy**.
- Check **Apps Script → Executions** for backend errors.
- Confirm that the Sheet ID is correct and the Google account authorised the script.
- Some managed Google Workspace accounts block public Apps Script web apps. If the organisation blocks “Anyone” access, ask the Workspace administrator for an approved deployment route.

## Touchscreen / kiosk use

- Open the deployed URL in Chrome or Edge.
- Press `F11` for browser full-screen mode.
- For a dedicated Windows kiosk, use Windows Assigned Access or the browser's kiosk launch option, configured by your IT team.
- The portal returns to the home screen after 60 seconds of inactivity. It avoids interrupting someone while they are actively filling in a form.
- Keep a staff member nearby to help visitors and to prevent unauthorised access to the device.

## Data and privacy notes

The form collects coordinator name, school, mobile number, preferred date, optional student estimate and optional notes. Add or revise the consent wording in `index.html` to match Sharda University's approved privacy notice and data-retention policy. Limit Sheet access to the staff who need it, and do not collect student-level personal information through this event form.
