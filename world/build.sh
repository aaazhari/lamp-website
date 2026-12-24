# npm i three esbuild (outside the site), then: sh build.sh /path/to/that/node_modules
NODE_PATH=$1 $1/.bin/esbuild world.js --bundle --minify --format=iife --target=es2020 --outfile=../public/site/home/world.js
