#!/usr/bin/env node
var fs = require('fs');

	let filecontent = filenameAndContent.slice(t+1);

	fs.writeFile(filename, filecontent, err => {
		if (!err) return;
		console.error(`failed to save file with name: ${filename}`, err);
	});
