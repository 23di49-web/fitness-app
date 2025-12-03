@echo off
echo Starting AI Fitness Trainer...
echo Open http://localhost:5000 in your browser.
waitress-serve --port=5000 backend.main:app
pause
