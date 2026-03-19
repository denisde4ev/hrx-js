#!/usr/bin/env node


// generic shell-line var helpers:

var [nadepath, $0, ...args] = process.argv;
if (!args[0].startsWith('-')) args[0] = '-'+args[0];
var [$1, $2, $3] = args;

var 
	stdout  = str => process.stdout.write(str +'\n'),
	stderr  = str => process.stderr.write(str +'\n'),
	noop    = ()  => undefined,
	freezer = o   => Object.freeze(Object.seal(o)), // hope to het somoptimosations¿ in loops. by adding this
_=0;


//

if ($1 === '--help') {
	stdout(`Usage: ${$0.replace(/^.*\//,'')} [-]<c|t|x> [-v] <-f FILE> [-b BOUUDARY] [--tostdout]`);
	process.exit(0);
}


//

var _o = { // o = opts = options 
	action: void 0, // one of 'x' // todo: ctx 
	verbose: false,
	file: void 0,
	tostdout: false,
	boundary: void 0,
	extractFiles: null,
};


// arg parsing:

argParsingLoop:
while ($1[0] === '-') {
	argParsingLoop_main: {
		argParsingLoop_longArgs_main:
		if ($1[1] === '-') {
			if ($1 === '--tostdout') { // todo: what does `tar -[cx] -f - --tostdout` or other arg combinations do
				_o.tostdout = true;
				args.splice(0,1); [$1, $2, $3] = args; // shift 1
			}

			break argParsingLoop_main;
		}

		argParsingLoop_shortArgs_main: {
			$1 = $1.substr(1);

			if ($1[0] === 'x') {
				_o.action = 'x';
				$1 = $1.substr(1);
			}

			if ($1[0] === 'v') {
				_o.verbose = true;
				$1 = $1.substr(1);
			}


			if ($1[0] === 'f') {
				$1 = $1.substr(1); if ($1 === '') { args.splice(0,1); [$1, $2, $3] = args; }
				_o.file = $1;
				break argParsingLoop_main;
			}

			if ($1[0] === 'b') {
				$1 = $1.substr(1); if ($1 === '') { args.splice(0,1); [$1, $2, $3] = args; }
				_o.boundary = $1;
				break argParsingLoop_main;
			}
		}


		argParsingLoop_shortArgs_continue: {
			if ($1 === '') {
				throw `not recognized or wrong order in arg: ${$1}`;
			}
		}
	}


	argParsingLoop_continue: {
		args.splice(0,1); [$1, $2, $3] = args; // shift 1
	}
}
if (args.length) {
	_o.extractFiles = args;
	args = []; [$1, $2, $3] = args;
	//_o.extractFiles = [];
	//do {
	//	_o.extractFiles = [];
	//} while (args.length);
}

// arg validation:

if (!_o.action) {
	throw "You must specify  one of the '-ctx' (but currently only -x is supported, todo)";
	//throw "You must specify one of the '-ctx'"
}

if (!_o.file) {
	throw "missing '-f'";
}

if (_o.boundary) {
	// TODO: validate/adapt '-b' opt
}
const o = freezer(_o);

// arg processing + main processing:


if (o.action === 'x' || o.action === 't') {
	var lp, clp; // lp == lineParser; clp == currentLineParser

	if (!o.boundary) {
		throw "(todo runtime detect boundary val) please specify '-b'";
	}

	const parser = { // x == xtractor // (--test == -t) is also type of xtractor
		handleLine(line) { // main handling fn
			if (line.startsWith(parser.boundary)) {
				this._reset();

				let remaining = line.substr(parser.boundary.length); // rem = remaining
				if (remaining[0] === '') {
					this._isComment = true;
					clp = parser.parse.comment;
				} else {
					this._fname = remaining.substr(1); // extend-todo: parse non standart guote, owner:group and fmode
					if (remaining[0] !== ' ') {
						this._fname = remaining;
						clp = parser.parse.beginFile;
					}
					if (this._fname === '') {
						this._isInvalid = true;
						stderr('invalid filename, (todo more verbose+descriptive msg)')
					}
				}

			}

			return clp(line);
		},


		_outLine(str) {
			;
		},

		end(lineWithNoEOFNL) {
			if (lineWithNoEOFNL) {
				;
			}

			this._reset();
		},

		_reset() {
			this._isInvalid = void 0;
			this._isComment = void 0;
			this._fname     = void 0;
			//this._fmode = void 0;
			//this._fowner = void 0;
			//this._fgroup = void 0;
		},
	};
	parser._reset();

	// maon parser handling fnd:
	if (o.verbose) {
		parser.handleLine = function (line) {
			
		};
		const parser = { // parser.lineParsers
			//beginInvalid: noop,
			isInvalid: noop,
			//beginComment(line) { clp = this.comment; },
			parseComment(line) {
				-- if verbose; then echo $line;
				
			},
			parseBeginFile(line, file) {
				if (o.extractFiles) {
					if (!o.extractFiles.includes(file)) {
						clp = boop;
						return;
					}
				}

				if (file.endsWith('/')) {
					clp = this._parseDir;
				} else {
					clp = ;
				}
			}
		}
	}
	if (o.tostdout) {
		parser.outputLine = function (str) {
			-- echo str >> this._fname;
		}
	}

	//parser.parseNew   = parser.parseNew .bind(x);
	//parser.parseBody  = parser.parseBody.bind(x);
	parser.lineParser  = parser.lineParser.bind(x);

	lp = parser.handleLine;
	clp = function (line) {
		stderr(
			`warning: unexpected line before initial boundary`+
			(o.verbose?`: '${line}'`:'')+
			'\n'
		);
	}

}

