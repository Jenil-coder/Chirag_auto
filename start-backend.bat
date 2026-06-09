@echo off
title Chirag Auto Adviser - Backend
echo Starting Backend Development Server...
pnpm dev:backend
if %ERRORLEVEL% neq 0 (
    echo pnpm failed, trying npm...
    npm run dev:backend
)
pause
