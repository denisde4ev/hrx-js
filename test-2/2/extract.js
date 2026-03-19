#!/usr/bin/env node

/** @constant */
var readline = require('readline');

/** @constant */
var fs = require('fs');


/** @constant */
var rl = readline.createInterface({
	input: process.stdin,
	output: process.stdout
});

/** bolean */
var ended = false;

// Listen for the 'end' event on the underlying readable stream
rl.on('end', /** @returns {void} */ () => {
	ended = true;
});

/** number */
var i = 0;


rl.on('line', /** @returns {void} */ function(/** string */ line) {
	console.log(line);
	if (ended) {
		console.log("This is the last line.");
	}
});



