@echo off
title Chirag Auto Adviser - Frontend
echo Starting Frontend Development Server...
pnpm dev:frontend
if %ERRORLEVEL% neq 0 (
    echo pnpm failed, trying npm...
    npm run dev:frontend
)
pause
