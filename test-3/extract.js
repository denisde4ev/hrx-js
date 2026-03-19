#!/usr/bin/env node
var fs = require('fs');

// var t;
var arr = fs.readFileSync(0).toString().split('<==>');
if (arr.shift() !== '') {
	console.error('first line must start with <==>')
	process.exit(1);
	throw 1;
}

//var writers = [];
for (let filenameAndContent of arr) {
	let t = filenameAndContent.indexOf('\n');
	let filename = filenameAndContent.slice(0, t);
	filename = filename.replace(/^ /, ''); // '<==> a.txt' -> ' a.txt' -> 'a.txt'
	if (filename === '') continue;
	let filecontent = filenameAndContent.slice(t+1);

	fs.writeFile(filename, filecontent, err => {
		if (!err) return;
		console.error(`failed to save file with name: ${filename}`, err);
	});
}
