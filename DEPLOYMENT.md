# Deployment Guide for Antigravity Fitness

This guide explains how to deploy your AI-powered fitness application to **Render**, a popular and free cloud hosting platform.

## Prerequisites

1.  **GitHub Account**: You need a GitHub account to host your code.
2.  **Render Account**: Sign up at [render.com](https://render.com).

## Step 1: Push Code to GitHub

If you haven't already, you need to push your code to a GitHub repository.

1.  Initialize Git (if not done):
    ```bash
    git init
    git add .
    git commit -m "Initial commit"
    ```
2.  Create a new repository on GitHub.
3.  Link and push:
    ```bash
    git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
    git branch -M main
    git push -u origin main
    ```

## Step 2: Deploy on Render

1.  **Log in** to your Render dashboard.
2.  Click **New +** and select **Web Service**.
3.  Connect your GitHub account and select the repository you just pushed.
4.  **Configure the Service**:
    *   **Name**: `antigravity-fitness` (or any name you like)
    *   **Region**: Choose the one closest to you.
    *   **Branch**: `main`
    *   **Root Directory**: Leave blank (default is `.`).
    *   **Runtime**: `Python 3`
    *   **Build Command**: `pip install -r requirements.txt`
    *   **Start Command**: `gunicorn backend.main:app`
5.  **Free Tier**: Select the "Free" instance type.
6.  Click **Create Web Service**.

## Step 3: Verify Deployment

Render will start building your app. You can watch the logs in the dashboard.
Once it says **Live**, click the URL provided (e.g., `https://antigravity-fitness.onrender.com`).

### Troubleshooting

*   **System Dependencies**: This app uses `opencv-python-headless` (which should be in `requirements.txt`). If you see errors related to `libGL.so`, ensure `opencv-python-headless` is used instead of `opencv-python`.
*   **Memory**: The free tier has 512MB RAM. If the app crashes during ML inference, you might need a paid instance or optimize the model.
