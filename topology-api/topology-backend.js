const app = require("./app.js");

// Start the server
const port = process.argv[2] || 4000;
const protocol = process.env.PROTOCOL || 'http';

if (protocol === 'https') {
    // SSL config
    const sslOptions = {
        key: fs.readFileSync('/etc/pki/tls/private/sipmon.local.key'),
        cert: fs.readFileSync('/etc/pki/tls/certs/sipmon.local.crt'),
    };

    https.createServer(sslOptions, app).listen(port, '0.0.0.0', () => {
        console.log(`HTTPS Server started on port ${port}`);
    });
} else {
    app.listen(port, '0.0.0.0', () => {
        console.log(`HTTP Server started on port ${port}`);
    });

}
