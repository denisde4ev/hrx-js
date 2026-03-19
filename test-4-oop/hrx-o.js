#!/usr/bin/env node

const fs = require('fs');


		// "(soon                         )	c	Create" \
		// "(in progress - mostly done    )	t	List" \

class hrx_extracting {
		// "(ok, bugs:eof-nl,mparents     )	x	Extract" \
	constructor(o={
		// "(ok                           )	-f FILE	Name of HRXFILE ('-' for stdin/out)" \
		filepath = '-', // if no filename || filename = '-' then from stdin

		// "(soon                         )	-v	Verbose" \
		verbose = false,
		boundary = null, // auto detect from first boundary-like line that you get from the file

		// "(consider                     )	-C DIR	Change to DIR before operation" \

		// "(soon                         )	-O	Extract to stdout" \
		toStdOut = false,

		// "(consider extension           )	-m	Don't restore mtime" \
		// "(consider extension           )	-o	Don't restore user:group" \
		// "(consider/soon exists check   )	-k	Don't replace existing files" \




		// { // wont add:
		// "(won't add                    )	-Z	(De)compress using compress" \
		// "(won't add                    )	-z	(De)compress using gzip" \
		// "(won't add                    )	-J	(De)compress using xz" \
		// "(won't add                    )	-j	(De)compress using bzip2" \
		// "(won't add                    )	--lzma	(De)compress using lzma" \
		// "(won't add/consider           )	-a	(De)compress based on extension" \
		// }

		// "(consider extension           )	-h	Follow symlinks    ( consider extension to hrx -> .hrx+unix whene boundary have permissions and allows symlinks )" \

		// "(consider glob                )	-T FILE	File with names to include" \
		// "(consider glob                )	-X FILE	File with glob patterns to exclude" \
		// "(consider glob                )	--exclude PATTERN	Glob pattern to exclude" \

		// "(consider/soon exists check   )	--overwrite		Replace existing files" \

		// "(nothing done                 )	--strip-components NUM	NUM of leading components to strip" \

		// "(nothing done                 )	--no-recursion		Don't descend in directories" \

		// "(consider extension           )	--numeric-owner		Use numeric user:group" \
		// "(consider extension           )	--no-same-permissions	Don't restore access permissions" \

		// "" \
		// "GNU tar:" \
		// "(consider/soon exists check   )	--skip-old-files	don't replace existing files when extracting, silently skip over them" \

	}) {
		Object.assign(this, o);

		this.lineReader = null;

		this.start();
	},

	start() {
		this.lineReader
		this.
	}
}
