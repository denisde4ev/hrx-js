#!/usr/bin/env node

var readlinePromises = require('node:readline/promises');

var rl = readlinePromises.createInterface({
	input: process.stdin,
	output: process.stdout,
});

log=console.log;

rl.on('line', (line) => { // debug
	log(`Received: ${line}`, JSON.stringify(line));
});



var fns = [];
var fn = function () { };
fns.push(fn);
rl.on('line', fn);
