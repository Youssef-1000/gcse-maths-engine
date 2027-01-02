# Daily Discord report

GitHub Actions runs a Node script at 9 am Europe/London, including British Summer Time. Scheduled runs can start late. No AI, Apps Script or site deployment is involved. The report covers yesterday in the GA4 property's timezone, filtered to spawnpointmaths.com and www.spawnpointmaths.com. It compares with the same weekday a week earlier. GA4 can revise recent counts.

## One-time setup

1. In [Google Cloud](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com), select a project and enable Google Analytics Data API. Create a [dedicated service account](https://console.cloud.google.com/iam-admin/serviceaccounts) with no project roles. Copy its email.
2. In [Google Analytics](https://analytics.google.com/), select the SpawnPoint Maths property. Under Admin → Property access management, add that email as **Viewer** only. Copy the numeric Property ID from Property details. The tracking tag beginning with G- is different.
3. In Google Cloud, open the service account → Keys → Add key → Create new key → JSON. Keep it private. If your organisation blocks keys, do not disable that protection. Use workload identity federation instead, which needs a different authentication step.
4. Open [GitHub Actions repository secrets](https://github.com/Youssef-1000/gcse-maths-engine/settings/secrets/actions) and select **New repository secret** for each entry below. Never commit these values or paste them in chat.

| Secret | Value |
| --- | --- |
| GA4_PROPERTY_ID | Numeric property ID |
| GA4_SERVICE_ACCOUNT_JSON | Entire contents of the downloaded JSON file |
| DISCORD_WEBHOOK_URL | A fresh webhook URL for your private reporting channel from Discord channel settings → Integrations → Webhooks |

5. After merging, open [Daily website report](https://github.com/Youssef-1000/gcse-maths-engine/actions/workflows/analytics.yml), choose **Run workflow** on main and check the channel. Each manual run posts again. If you installed the earlier Apps Script, run its stopReports function to prevent duplicate messages.

Only aggregated counts and predefined section names are shared. No individual page paths are posted. HTTP 403 from Analytics usually means the API is disabled or the account lacks Viewer access. Discord 404 usually means the webhook has been deleted. Disable the workflow under Actions to pause reports. GitHub may disable scheduled workflows after 60 days of inactivity in public repositories.

Run the offline checks with `node --test tests/daily-report.test.ts`.
