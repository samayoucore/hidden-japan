// gulpfile.js
// Modernized build for Node 24:
//   HTML  -> posthtml (extend / include / beautify)
//   SCSS  -> Dart Sass -> PostCSS (autoprefixer [+ cssnano]) -> *.min.css
//   JS    -> esbuild (bundle + minify + sourcemap)
// -------------------------------------------------------------------

const gulp = require('gulp');
const plumber = require('gulp-plumber');
const rename = require('gulp-rename');
const maps = require('gulp-sourcemaps');
const argv = require('yargs').argv;

const server = require('browser-sync').create();

const isDev = !!argv.dev;


// tasks: html
// transform templates with posthtml (extend + include)

const posthtml = require('gulp-posthtml');

function html() {
  const root = './src/html';

  return gulp
    .src(['src/html/**/*.html', '!src/html/inc/**'])
    .pipe(plumber())
    .pipe(
      posthtml([
        require('posthtml-extend')({ root }),
        require('posthtml-include')({ root }),
        require('posthtml-beautify')(),
      ])
    )
    .pipe(gulp.dest('static'));
}


// tasks: scss
// compile Dart Sass, autoprefix and (in prod) minify with cssnano

const sass = require('gulp-sass')(require('sass'));
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');

function scss() {
  const plugins = [autoprefixer()];
  if (!isDev) plugins.push(cssnano({ preset: 'default' }));

  return gulp
    .src('src/scss/*.scss')
    .pipe(plumber())
    .pipe(maps.init())
    .pipe(
      sass({
        // legacy theme still uses @import + global Sass functions; these are
        // deprecated (removed only in Dart Sass 3.0) but valid today.
        silenceDeprecations: ['import', 'global-builtin', 'if-function'],
      }).on('error', sass.logError)
    )
    .pipe(postcss(plugins))
    .pipe(rename({ suffix: '.min' }))
    .pipe(maps.write('.'))
    .pipe(gulp.dest('static/assets'))
    .pipe(server.stream());
}


// tasks: js
// bundle ES modules / CommonJS with esbuild, minify in prod

const esbuild = require('esbuild');

async function js() {
  await esbuild.build({
    entryPoints: {
      'theme.min': 'src/js/theme.js',
      'vendor.min': 'src/js/vendor.js',
    },
    bundle: true,
    minify: !isDev,
    sourcemap: true,
    target: ['es2017'],
    outdir: 'static/assets',
    logLevel: 'warning',
  });

  if (server.active) server.reload();
}


// build: default

const build = gulp.series(html, scss, js);


// watch + serve: `gulp watch`

function reload(done) {
  server.reload();
  done();
}

function serve() {
  server.init({
    server: argv.proxy ? false : 'static',
    proxy: argv.proxy || false,
    port: 8081,
    ui: false,
    notify: false,
    open: !!argv.open,
  });

  gulp.watch('src/html/**/*.html', gulp.series(html, reload));
  gulp.watch('src/scss/**/*.scss', scss);
  gulp.watch('src/js/**/*.js', js);
}


exports.html = html;
exports.scss = scss;
exports.js = js;
exports.build = build;
exports.watch = gulp.series(build, serve);
exports.default = build;
