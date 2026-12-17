# IR Explosion Map (nfejar.online)

> The site nfejar.online is offline and the domain no longer resolves. The code here is the full frontend and API; see [Local Development](#local-development) to run it.

## Overview

The IR Explosion Map visualizes explosion events in Iran, based on citizen-submitted reports from Telegram. The platform aggregates, processes, and analyzes reports to provide approximate locations, event types, and target classifications. The website aims to inform the general public about areas affected by explosions.

## Features

* Interactive map of Iran displaying explosion events as color-coded markers.
* Clickable markers show:

  * Date of event
  * Description
  * Event type (explosion, strike, fire, other)
  * Target type (e.g., military, industrial)
  * Probable location
  * Link to original Telegram reports
* City/event search functionality with autocomplete.
* Side panel for submitting new event reports to Airtable.
* Data refreshed from Airtable on page load.
* Toast notifications for user feedback.
* Mobile responsive layout.

## Architecture

* **Frontend:** Single-file HTML with inline CSS/JS (`index.html`)
* **Data Pipeline:** Python scripts (`gpt-scripts/`); in production they ran as GitHub Actions workflows in a separate private repository, since deleted
* **API:** Vercel Serverless Functions (`api/fetchMarkers.js`, `api/submitMarker.js`)
* **Database:** Airtable
* **Hosting:** Vercel
* **External APIs:** OpenAI API (see the models below)

### Pipeline Overview

1. **Scraping:** Reports are gathered from Telegram (bot located in a separate repository).
2. **Cleaning** (`process_reports.py`): each report is translated and structured into JSON with `gpt-3.5-turbo`.
3. **Pre-Clustering** (`group_reports.py`): similar reports are grouped together.
4. **Analysis** (`analyze_clusters.py`): clusters or individual reports are analyzed with `gpt-4-turbo` to determine:

   * Event type
   * Likely target type
   * Estimated latitude and longitude
   * Summary reasoning in Farsi
5. **Database Integration:** Structured results are saved to Airtable.

The scripts in `gpt-scripts/` are the first version of the pipeline and stop at
`final_analysis.jsonl`. In production (June–July 2025) the pipeline ran from a
separate private repository (since deleted) as GitHub Actions workflows: a scheduled scraper,
a scheduled processing and analysis job, and a push-to-Airtable job that ran on
each push. That later version used `o3-mini` for cleaning and `gpt-4o` for
analysis. The schedules are now disabled.
6. **Website Rendering:** Data is fetched from Airtable via serverless API and displayed on the map.

## Deployment

This project is deployed on Vercel as a static site with serverless API functions.

### Environment Variables (set in Vercel dashboard)

```
AIRTABLE_READ_TOKEN    — Airtable read-only personal access token
AIRTABLE_WRITE_TOKEN   — Airtable write personal access token
AIRTABLE_BASE_ID       — Airtable base ID
```

### Local Development

For local development with API routes, use the Vercel CLI:

```bash
cp .env.example .env   # fill in your own Airtable tokens and base id
npm run dev            # runs `vercel dev` via npx
```

## Usage

* Events are automatically loaded from Airtable on page load.
* Click markers to inspect event details.
* Use the search bar to locate events by city or description.
* Click "ثبت رویداد" to submit new event reports.

## Limitations

* Accuracy depends on citizen reports from Telegram.
* Approximate locations and classifications are model predictions and may contain errors.
* Some events may be missing or misclassified.

## Contributing

* Contributions to the frontend map visualization or documentation are welcome.
* The Telegram bot and scraping logic reside in a separate repository.
* Ensure API keys and sensitive data are not committed.

## License

* This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.

## Acknowledgments

* OpenAI for the GPT APIs.
* Airtable for database management.
* Vercel for hosting.
* Citizen reporters on Telegram whose submissions power this platform.
