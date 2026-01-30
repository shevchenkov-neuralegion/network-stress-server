# Simple Mock Server

A Node.js mock server that generates configurable pages, each making multiple requests with customizable data sizes.

## Features

- **Configurable number of pages** (default: 50)
- **Configurable requests per page** (default: 30)
- **Configurable data size per request** (default: 1MB)
- **Real-time progress tracking**
- **Request timing and success/failure reporting**
- **Live statistics dashboard**
- **Clean, modern UI with progress bars**

## Environment Variables

The server can be configured using environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `TOTAL_PAGES` | 50 | Number of HTML pages to generate |
| `REQUESTS_PER_PAGE` | 30 | Number of requests each page makes |
| `DATA_SIZE_MB` | 1 | Size of data per request in MB |

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (optional):
   ```bash
   cp .env.example .env
   # Edit .env with your desired values
   ```

3. Start the server:
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Usage Examples

### Default Configuration
```bash
npm start
```
- 50 pages, 30 requests each, 1MB data per request

### Custom Configuration
```bash
PORT=8080 TOTAL_PAGES=100 REQUESTS_PER_PAGE=50 DATA_SIZE_MB=2 npm start
```
- 100 pages, 50 requests each, 2MB data per request

### Using .env file
```bash
# .env
PORT=4000
TOTAL_PAGES=25
REQUESTS_PER_PAGE=20
DATA_SIZE_MB=5

npm start
```

## Usage

- The home page shows statistics and links to all pages
- Each page automatically starts making requests when loaded
- You can also manually start/clear requests using the buttons
- Each request fetches data from `/api/data` endpoint
- Progress is shown in real-time with a progress bar
- Individual request results show success/failure, data size, and timing
- Live statistics show total requests served and data transferred

## API Endpoints

- `GET /` - Home page with links to all pages
- `GET /api/data` - Returns configured size of data
- `GET /api/stats` - Returns current server statistics
- `GET /page{1-N}.html` - Individual test pages

## Technology Stack

- Node.js
- Express.js
- Vanilla JavaScript (client-side)
- HTML5/CSS3

## File Structure

```
simple-mock/
├── package.json          # Dependencies and scripts
├── server.js             # Main server file
├── README.md             # This file
├── .env.example          # Environment variables example
└── public/               # Auto-generated pages
    ├── page1.html
    ├── page2.html
    └── ... (pageN.html)
```
