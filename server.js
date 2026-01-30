const express = require('express');
const path = require('path');
const fs = require('fs');

// Load environment variables
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const TOTAL_PAGES = parseInt(process.env.TOTAL_PAGES) || 50;
const REQUESTS_PER_PAGE = parseInt(process.env.REQUESTS_PER_PAGE) || 30;
const DATA_SIZE_MB = parseInt(process.env.DATA_SIZE_MB) || 1;

// Global statistics
let totalDataServed = 0;
let totalRequests = 0;

// Middleware
app.use(express.static('public'));

// Generate data based on configured size
function generateData() {
    const data = 'x'.repeat(DATA_SIZE_MB * 1024 * 1024); // Generate configured MB of data
    return data;
}

// API endpoint to serve data
app.get('/api/data', (req, res) => {
    const data = generateData();
    totalDataServed += data.length;
    totalRequests++;
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Length', data.length);
    res.send(data);
});

// API endpoint to get current statistics
app.get('/api/stats', (req, res) => {
    res.json({
        totalDataServed: totalDataServed,
        totalRequests: totalRequests,
        totalDataServedMB: (totalDataServed / 1024 / 1024).toFixed(2),
        totalDataServedGB: (totalDataServed / 1024 / 1024 / 1024).toFixed(3)
    });
});

// Generate HTML pages
function generatePages() {
    const publicDir = path.join(__dirname, 'public');

    // Create public directory if it doesn't exist
    if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir);
    }

    for (let i = 1; i <= TOTAL_PAGES; i++) {
        const pageContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page ${i}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 20px;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .status {
            margin: 10px 0;
            padding: 10px;
            border-radius: 4px;
        }
        .success { background-color: #d4edda; color: #155724; }
        .error { background-color: #f8d7da; color: #721c24; }
        .loading { background-color: #d1ecf1; color: #0c5460; }
        .progress {
            width: 100%;
            height: 20px;
            background-color: #e9ecef;
            border-radius: 10px;
            overflow: hidden;
            margin: 10px 0;
        }
        .progress-bar {
            height: 100%;
            background-color: #007bff;
            transition: width 0.3s ease;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Page ${i}</h1>
        <p>This page will make ${REQUESTS_PER_PAGE} requests to the server, each fetching ${DATA_SIZE_MB}MB of data.</p>
        
        <div class="progress">
            <div class="progress-bar" id="progressBar" style="width: 0%"></div>
        </div>
        
        <div id="status" class="status loading">
            Initializing requests...
        </div>
        
        <div id="results"></div>
        
        <button onclick="startRequests()">Start Requests</button>
        <button onclick="clearResults()">Clear Results</button>
    </div>

    <script>
        let completedRequests = 0;
        const totalRequests = ${REQUESTS_PER_PAGE};
        
        function updateStatus(message, type = 'loading') {
            const statusDiv = document.getElementById('status');
            statusDiv.textContent = message;
            statusDiv.className = 'status ' + type;
        }
        
        function updateProgress() {
            const progressBar = document.getElementById('progressBar');
            const percentage = (completedRequests / totalRequests) * 100;
            progressBar.style.width = percentage + '%';
        }
        
        function addResult(requestNumber, success, size, time) {
            const resultsDiv = document.getElementById('results');
            const resultDiv = document.createElement('div');
            resultDiv.className = 'status ' + (success ? 'success' : 'error');
            resultDiv.innerHTML = \`
                Request \${requestNumber}: \${success ? 'Success' : 'Failed'} - 
                Size: \${(size / 1024 / 1024).toFixed(2)}MB - 
                Time: \${time}ms
            \`;
            resultsDiv.appendChild(resultDiv);
        }
        
        async function makeRequest(requestNumber) {
            const startTime = Date.now();
            
            try {
                const response = await fetch('/api/data');
                const data = await response.text();
                const endTime = Date.now();
                const duration = endTime - startTime;
                
                completedRequests++;
                updateProgress();
                addResult(requestNumber, true, data.length, duration);
                
                if (completedRequests === totalRequests) {
                    updateStatus(\`All \${totalRequests} requests completed successfully!\`, 'success');
                }
                
            } catch (error) {
                const endTime = Date.now();
                const duration = endTime - startTime;
                
                completedRequests++;
                updateProgress();
                addResult(requestNumber, false, 0, duration);
                
                if (completedRequests === totalRequests) {
                    updateStatus(\`Completed with errors. \${totalRequests - completedRequests} requests failed.\`, 'error');
                }
            }
        }
        
        async function startRequests() {
            completedRequests = 0;
            updateProgress();
            clearResults();
            updateStatus('Making ${REQUESTS_PER_PAGE} requests...', 'loading');
            
            // Make all ${REQUESTS_PER_PAGE} requests concurrently
            const promises = [];
            for (let i = 1; i <= totalRequests; i++) {
                promises.push(makeRequest(i));
            }
            
            await Promise.all(promises);
        }
        
        function clearResults() {
            document.getElementById('results').innerHTML = '';
            updateStatus('Results cleared', 'loading');
        }
        
        // Auto-start requests when page loads
        window.addEventListener('load', () => {
            setTimeout(startRequests, 1000);
        });
    </script>
</body>
</html>`;

        fs.writeFileSync(path.join(publicDir, `page${i}.html`), pageContent);
    }
}

// Generate pages on server start
generatePages();

// Home page with links to all pages
app.get('/', (req, res) => {
    let links = '';
    for (let i = 1; i <= TOTAL_PAGES; i++) {
        links += `<a href="/page${i}.html" target="_blank" class="page-link">Page ${i}</a>`;
    }

    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simple Mock Server</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .container { max-width: 600px; margin: 0 auto; }
        .pages-grid { display: grid; gap: 10px; align-items: center; justify-items: center; grid-auto-rows: unset; grid-template-columns: repeat(auto-fill, 110px); }
        .page-link { text-decoration: none; color: #007bff; padding: 8px 12px; border: 1px solid #007bff; border-radius: 4px; transition: all 0.3s ease; }
        .page-link:hover { background-color: #007bff; color: white; }
        .stats { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Simple Mock Server</h1>
        <div class="stats">
            <h2>Server Statistics:</h2>
            <p><strong>Total Pages:</strong> ${TOTAL_PAGES}</p>
            <p><strong>Requests per Page:</strong> ${REQUESTS_PER_PAGE}</p>
            <p><strong>Data per Request:</strong> ${DATA_SIZE_MB}MB</p>
            <p><strong>Total Data per Page:</strong> ${REQUESTS_PER_PAGE * DATA_SIZE_MB}MB</p>
            <p><strong>Total Potential Data:</strong> ${(TOTAL_PAGES * REQUESTS_PER_PAGE * DATA_SIZE_MB / 1024).toFixed(1)}GB</p>
            <div id="live-stats" style="margin-top: 15px; padding: 10px; background: #e9ecef; border-radius: 4px;">
                <h3>Live Statistics:</h3>
                <p><strong>Total Requests Served:</strong> <span id="total-requests">0</span></p>
                <p><strong>Total Data Served:</strong> <span id="total-data">0</span> MB (<span id="total-data-gb">0</span> GB)</p>
            </div>
        </div>
        <h2>Available Pages:</h2>
        <div class="pages-grid">${links}</div>
    </div>
    
    <script>
        async function updateStats() {
            try {
                const response = await fetch('/api/stats');
                const stats = await response.json();
                document.getElementById('total-requests').textContent = stats.totalRequests;
                document.getElementById('total-data').textContent = stats.totalDataServedMB;
                document.getElementById('total-data-gb').textContent = stats.totalDataServedGB;
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            }
        }
        
        // Update stats every second
        setInterval(updateStats, 1000);
        
        // Initial stats update
        updateStats();
    </script>
</body>
</html>`);
});

app.listen(PORT, () => {
    console.log(`Mock server running on http://localhost:${PORT}`);
    console.log(`Generated ${TOTAL_PAGES} pages in /public directory`);
    console.log(`Each page will make ${REQUESTS_PER_PAGE} requests with ${DATA_SIZE_MB}MB of data`);
});
