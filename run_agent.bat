@echo off
:: Navigates to your project directory
cd /d "D:\cursor\AI Agent"

:: Runs the Groww Agent
npm run start:agent

:: Optional: Keeps the window open if there is an error, so you can see it.
if %errorlevel% neq 0 pause
