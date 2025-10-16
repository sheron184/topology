const express = require('express');
const router = express.Router();
const util = require("util");
const fs = require("fs");
const path = require("path");
const readDirAsync = util.promisify(fs.readdir);

const templatesPath = path.join(__dirname, "../templates");

router.get('/all_templates', async (req, res) => {
    const files = await readDirAsync("templates");
    const filePaths = files.map(file => path.join(templatesPath, file));

    const classInstances = await Promise.all(
        filePaths.map(async (filePath) => {
            const module = require(filePath);
            const classInstance = new module();
            await classInstance.setFields();
            return classInstance;
        })
    );

    res.json(classInstances);
});

router.post('/generate/:name', async (req, res) => {
    const filePath = path.join(templatesPath, `${req.params.name}.js`);
    const data = req.body;
    const module = require(filePath);
    const classInstance = new module();
    const nodes = await classInstance.generateNodes(data);
    res.json(nodes);
});

module.exports = router;