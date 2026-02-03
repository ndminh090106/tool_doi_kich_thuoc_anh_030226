# ProBatch Image Resizer

A static, client-side tool for batch resizing, cropping, and processing images. Built with Vanilla JS and Tailwind CSS. No build steps required.

## Features
- **Batch Processing**: Upload entire folders.
- **Auto-Crop**: Smart "cover" fit for various aspect ratios (1:1, 9:16, 16:9, etc).
- **Effects**: Grayscale filter, Mirror flip.
- **Privacy First**: All processing happens in your browser. No images are uploaded to any server.

## 🚀 How to Deploy on Vercel

Since this is a static HTML site with no build process, deployment is instant.

1. **Fork/Clone** this repository to your GitHub.
2. Log in to **Vercel** and click **"Add New..."** > **"Project"**.
3. Import your Git repository.
4. **Build & Development Settings**:
   - **Framework Preset**: Select **Other** (or just leave it default, Vercel detects static files automatically).
   - **Build Command**: Leave empty.
   - **Output Directory**: Leave empty (it serves the root).
5. Click **Deploy**.

## Local Development

Simply open `index.html` in your browser. No server required.
