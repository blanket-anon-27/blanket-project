Sources for static/js/app.js and static/js/viewer.js (classic bundles, so the page also works
when hosted in a sandboxed frame with a null origin, where module scripts and fetch are blocked).
Data, captions and the trial point clouds are embedded at build time; fonts are inlined in site.css.

  esbuild src/main.js --bundle --format=iife --minify --loader:.vtt=text --outfile=static/js/app.js
  esbuild src/viewer3d.js --bundle --format=iife --minify --loader:.bin=binary --outfile=static/js/viewer.js
