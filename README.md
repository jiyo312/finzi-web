# Finzi Web

The web app for Finzi, a personal finance app that turns receipt photos into tracked spending.

Photograph a receipt, check what the AI read from it, and save it as a transaction. Finzi sorts your spending into categories and shows where your money went.

## Features

- **Receipt to transaction:** upload a JPG or PNG receipt. The text is read from the image, a language model pulls out the merchant, date, items and amounts, and you review and edit the result before saving.
- **Manual transactions:** add income, expenses or savings by hand when there is no receipt.
- **Categories:** every user gets their own set of starter categories and can add, edit or delete them. The AI picks an expense category for each receipt based on the category descriptions.
- **Multiple currencies:** the currency is detected from the receipt (symbol or merchant location). When there is no clue, your default currency is used. New users start with PHP and can change it on the Account page.
- **Dashboard:** pick any month and year to see income, expenses, savings and remaining balance, a spending chart by category, and your recent transactions.
- **Sign in with Google:** each user's data is private to their account.
- **Account page:** see your profile, change your default currency, or permanently delete your account and all its data.

An AI agent that answers questions about your spending in plain language is described in the docs.

## Run Finzi locally

This repository is only the web app. It needs the API, database and local AWS services to work, so don't run it on its own.

Clone **finzi-docs** and follow its quick start. It explains how to set up and run the entire app on your machine, step by step.

```bash
git clone git@github.com:jiyo312/finzi-docs.git
cd finzi-docs
npm install
npm run start
```

Then open http://localhost:3001 and read **Quick start**.

## Built with

React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router and Recharts.

## Project layout

```text
src/
  app/             App shell: layout, sidebar and menus
  configuration/   API addresses (api-urls.ts)
  core/            Authentication: login page and route guard
  features/        One folder per feature (categories, dashboard, receipts, transactions, users, ...)
  shared/          Components, hooks and helpers used across features
```
