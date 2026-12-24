#!/bin/sh
# Puts the built site on the gh-pages branch.   npm run build && sh tools/publish.sh
set -e
d=$(mktemp -d); cp -r index.html product.html about.html made.html play.html how.html village-quilt.html quilt.js quilt.css sw.js project.json shots "$d"; mkdir "$d/fonts"; cp fonts/Quilt.woff fonts/QuiltK.woff fonts/OFL*.txt "$d/fonts"; touch "$d/.nojekyll"
tree=$(GIT_INDEX_FILE="$d.index" GIT_WORK_TREE="$d" sh -c 'git add -A . && git write-tree')
old=$(git ls-remote origin refs/heads/gh-pages | cut -f1)
[ -n "$old" ] && git fetch -q origin gh-pages
new=$(git commit-tree "$tree" ${old:+-p $old} -m "The site, built from $(git rev-parse --short HEAD)")
git push origin "$new:refs/heads/gh-pages"; rm -rf "$d" "$d.index"
