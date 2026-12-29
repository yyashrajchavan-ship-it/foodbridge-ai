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

The original frontend and backend folders are reference code only. They are not connected to production. Never deploy their default credentials or seed data.
