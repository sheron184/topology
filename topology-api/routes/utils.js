const express = require('express')
const router = express.Router()
const fs = require('fs');
const path = require('path');
const util = require('util');
const readDirAsync = util.promisify(fs.readdir);
const { acl } = require('../axios.js');
const { centreon_clapi } = require('./broker/v2/func/centreon_clapi.js');
const { cronData } = require("../services/cron.js");

router.use(express.json());

const publicImagesPath = path.join('./public', 'images');
const uploadsPath = path.join('./public', 'uploads');

// Get session_id from cookie header
function getSessionId(req) {
    const cookies = req.headers.cookie;
    const sp = cookies.split(';');
    let session_id = null;

    sp.forEach(s => {
        const ssp = s.trim().split('=');
        if (ssp[0] === 'PHPSESSID') {
            session_id = ssp[1];
        }
    });
    return session_id;
}

router.get('/api/images', async (req, res) => {
    let payload = [];

    const files = await readDirAsync(publicImagesPath);
    const uploads = await readDirAsync(uploadsPath);

    // Filter only the images with "_ok" or "-ok" at the end of the name
    const filteredFiles = files.filter((filename) => {
        const regex = /(_ok|-ok)\.[a-zA-Z]+$/;
        return filename.match(regex) !== null;
    });

    // Remove "_ok" or "-ok" from the end of the filenames
    const modifiedFiles = filteredFiles.map((filename) => {
        return filename.replace(/(_ok|-ok)\.[a-zA-Z]+$/, '');
    });

    modifiedFiles.forEach((file) => {
        payload.push({
            label: file,
            dir: 'images',
            uploads: false,
        });
    });

    uploads.forEach((file) => {
        payload.push({
            label: file,
            uploads: true,
            dir: 'uploads'
        });
    })

    res.json(payload);

});

router.post('/conf', (req, res) => {
    const data = req.body;

    fs.writeFile('MAPCONF.conf', JSON.stringify(data), (err) => {
        if (err) return res.json(err);
        res.json({ message: "success" })
    });
});

router.post('/upload/media', (req, res) => {
    const { data, file } = req.body;

    // Decode base64 data
    const decodedData = Buffer.from(data, 'base64');

    // Path to save the file
    const filePath = path.join(uploadsPath, file);

    // Write the file to the server
    fs.writeFile(filePath, decodedData, 'binary', (err) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Internal Server Error');
        }

        res.status(200).send('File uploaded successfully');
    });

});

router.get('/check/module', async (req, res) => {
    const resp = await acl.post('/', {
        action: "checkModule",
        session_id: getSessionId(req),
        data: {
            module_name: "sipmontopology"
        }
    });
    res.json(resp.data);
});

router.get('/contactgroups', async (req, res) => {
    const cg = await centreon_clapi.contactGroups();
    res.json(cg);
});

router.get('/cron/data', async (req, res) => {
    res.json(cronData);
});

module.exports = router;