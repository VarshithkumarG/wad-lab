const http = require('http');
const os = require('os');
const path = require('path');
const fs = require('fs');
const util = require('util');
const EventEmitter = require('events');

const emitter = new EventEmitter();
emitter.on('requestReceived', (url) => {
    console.log(`[EVENT] Request received for: ${url}`);
});

emitter.on('highMemoryUsage', (usage) => {
    console.log(`[EVENT] High memory usage detected: ${usage}%`);
});

emitter.on('systemInfo', (info) => {
    console.log(`[EVENT] System info accessed: ${info}`);
});

const server = http.createServer((req, res) => {
    if (req.url === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
    }

    emitter.emit('requestReceived', req.url);

    if (req.url === '/') {
        res.writeHead(200, {'Content-Type': 'text/html'});
        res.end(`
            <h1>Node.js Modules</h1>
            <ul>
                <li><a href="/system">System Information</a></li>
                <li><a href="/os-details">OS Details</a></li>
                <li><a href="/path-demo">Path Module</a></li>
            </ul>
        `);
    }
    else if (req.url === '/system') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        emitter.emit('systemInfo', 'system');
        const data = {
            platform: os.platform(),
            architecture: os.arch(),
            cpuCores: os.cpus().length,
            freeMemory: os.freemem(),
            totalMemory: os.totalmem(),
            release: os.release(),
            type: os.type()
        };
        res.end(JSON.stringify(data, null, 2));
    }
    else if (req.url === '/os-details') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        emitter.emit('systemInfo', 'os-details');
        const cpus = os.cpus();
        const data = {
            hostname: os.hostname(),
            platform: os.platform(),
            arch: os.arch(),
            cpuInfo: {
                model: cpus[0].model,
                speed: cpus[0].speed,
                cores: cpus.length
            },
            osVersion: {
                release: os.release(),
                type: os.type()
            },
            loadAverage: os.loadavg(),
            totalMemory: `${(os.totalmem() / (1024 ** 3)).toFixed(2)} GB`,
            freeMemory: `${(os.freemem() / (1024 ** 3)).toFixed(2)} GB`
        };
        res.end(JSON.stringify(data, null, 2));
    }
    else if (req.url === '/path-demo') {
        res.writeHead(200, {'Content-Type': 'application/json'});
        const demoPath = path.join(__dirname, 'data', 'files', 'demo.txt');
        const pathInfo = {
            join: path.join(__dirname, 'data', 'demo.txt'),
            resolve: path.resolve(__dirname, 'data', 'demo.txt'),
            dirname: path.dirname(demoPath),
            basename: path.basename(demoPath),
            extname: path.extname(demoPath),
            parse: path.parse(demoPath),
            normalize: path.normalize(__dirname + '/../data/files/demo.txt'),
            relative: path.relative(__dirname, demoPath),
            isAbsolute: path.isAbsolute(demoPath),
            delimiter: path.delimiter,
            sep: path.sep
        };
        res.end(JSON.stringify(pathInfo, null, 2));
    }
});

server.listen(3000, () => {
    console.log('Server running at http://localhost:3000/');
    emitter.emit('systemInfo', 'server-started');
});
