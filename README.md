# FoodBridge AI

**Owner of the project** — Yashraj Chavhan

FoodBridge AI helps businesses track surplus food, forecast demand, and coordinate donations and transport.

## Project layout

- [Frontend](frontend/) contains the web application built with React and Vite.
- [Backend](backend/) contains the Python API and database setup.
- [Snapshots](snapshots/) contains project screenshots.

## Before deployment

Configure your own database and application secrets. Review the bundled seed data, demo accounts, and service URLs before connecting a live service.

## Origin

This copy is based on [rounak-98/food-redistribution-ai](https://github.com/rounak-98/food-redistribution-ai). The original commit history and contributor credits are available in the linked repository.

## Live application

[Open FoodBridge AI](https://foodbridge-ai-yashraj.arcanetoast16384.chatgpt.site/)

The production site runs from the [live](live/) directory using a server-side Worker, ChatGPT sign-in and a shared D1 database. GitHub Pages redirects to it. Changes here require a separate Sites deployment.

Sign in to post, reserve or release an offer. The donor confirms collection. The board refreshes every ten seconds. Pickup estimates use nearest-neighbour regression on recorded outcomes, starting after five completed or expired listings in the same city. These are experimental estimates.

The Python service has its own database and deployment. The Sites board and the original Python app do not share accounts or listings.


## Original React and Python application

[Deploy the original application to Render](https://render.com/deploy?repo=https://github.com/yyashrajchavan-ship-it/foodbridge-ai)

The root Dockerfile builds React and serves it through FastAPI. The root Render blueprint creates a free Singapore web service and a separate PostgreSQL database. Free Render databases expire after 30 days. Plan for a backup or upgrade before expiry. Check /healthz after deployment.

For local use, install backend/requirements-test.txt under Python 3.12, run npm ci and npm run build in frontend, and run python backend/tests/test_flow.py from the repository root. Set a unique 32-byte or longer SECRET_KEY in your environment and run uvicorn app.main:app --app-dir backend. Local development defaults to SQLite. Hosted deployments require DATABASE_URL.

Register with an email and password, then sign in. Business users can add kg or g inventory, view forecasts and donate stock. NGOs accept offers. Volunteers claim tasks. The donor sees the pickup code in donation history and the NGO sees the handover code in accepted donations. No default accounts are created. Admin access requires provisioning by the operator.

The seven-day projection uses current inventory amounts, categories, dates and the original random forest training code with synthetic data. It is an estimate, not a food safety assessment.
