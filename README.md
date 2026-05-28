# InkCraft WebUI - Handwriting Generator

A professional handwriting generation tool featuring realistic stroke adjustments, multi-language support, custom copybook grid formats, and high-res PDF/PNG transparent exports. All processing happens locally within the user's browser, ensuring your content remains private.

## Local Development & Building

This project is built with React, Vite, and Tailwind CSS. 

### Prerequisites

You need Node.js and npm installed on your local machine.

### Installation

1. Clone or download the repository.
2. Install the required dependencies:

```bash
npm install
```

### Local Development

To run the application locally for development:

```bash
npm run dev
```

### Production Build

To build the application for production deployment, run:

```bash
npm run build
```

This command will bundle the application and output the static files into the `dist` directory. These are the files you need to deploy.

## Deployment to Cloudflare Pages

This project includes a `wrangler.toml` file configured for Cloudflare Pages, making deployment very straightforward.

### Option 1: Automatic Deployment via Git (Recommended)

1. **Push your code to GitHub or GitLab.**
2. **Log in to the Cloudflare Dashboard** and select **Workers & Pages**.
3. Click **Create application**, then switch to the **Pages** tab and click **Connect to Git**.
4. Select your repository containing the InkCraft WebUI code.
5. In the **Set up builds and deployments** section, configure the following:
   - **Framework preset**: `None` (or `Vite` if available)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
6. Click **Save and Deploy**. 

Cloudflare Pages will now automatically build and deploy your site whenever you push changes to your repository.

### Option 2: Direct Upload or Wrangler CLI

If you prefer to deploy manually using the CLI:

1. Ensure you have installed Wrangler: `npm install -g wrangler`
2. Authenticate with Cloudflare: `wrangler login`
3. Run the deployment command from the root of your project:

```bash
npx wrangler pages deploy dist
```

*(Note: You will need to run `npm run build` locally first before deploying the `dist` folder using direct upload).*
