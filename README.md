# Dish rotation

A mobile friendly page for Johnathan, Matthew, and Andrew. Johnathan starts, followed by Matthew, then Andrew, then Johnathan again. Tap **Mark dishes washed** to move to the next child. **Undo last turn** reverses the most recent completion once. The page refreshes when reopened and every two minutes while visible.

`config.js` is already connected to the supplied Google Apps Script deployment. You can proceed directly to the GitHub Pages steps below.

## Shared storage

Google Apps Script stores the current turn in script properties. Its consumer service has usage quotas, which can change. No paid database is required for this design. The web app deployment described below allows anyone with the URL to read and change the rotation. Use it only for this low sensitivity household task.

## Set up Google Apps Script

1. Open https://script.google.com/ and create a new project.
2. Replace the contents of the editor with `Code.gs` from this folder and save.
3. Choose **Deploy → New deployment**, then **Web app**.
4. Set **Execute as** to yourself and **Who has access** to **Anyone**, if your account offers that option. Deploy and complete Google's authorization prompts.
5. Copy the web app URL ending in `/exec`. Paste it into `config.js` between the quotes, for example `const DISH_API_URL = "https://script.google.com/macros/s/DEPLOYMENT_ID/exec";`.

If your organization does not allow access for anyone, this deployment method may not be available on that account. If you edit `Code.gs` later, use **Deploy → Manage deployments → Edit** and create a new version to update the deployment.

## Publish on GitHub Pages

1. Create a public GitHub repository and upload `index.html`, `style.css`, `app.js`, and the configured `config.js` to its root. Keep `Code.gs` separately or in the repository for reference.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then select the branch containing the files and `/(root)`.
3. Wait for the Pages URL to appear. Open it, mark a turn washed, and open the same URL on another device to confirm the shared turn changed. Undo if desired.
4. Share the Pages URL with the kids. They can use their browser's Add to Home Screen option on iPhone or iPad.

The page requires an internet connection and a deployed Apps Script URL. If an update cannot be confirmed, refresh before trying again. Simultaneous updates based on an old turn are rejected so the rotation does not advance twice.

Official references

- Google web apps: https://developers.google.com/apps-script/guides/web
- Google script properties: https://developers.google.com/apps-script/guides/properties
- Google quotas: https://developers.google.com/apps-script/guides/services/quotas
- GitHub Pages setup: https://docs.github.com/en/pages/quickstart
