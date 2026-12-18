const autoprefixer = require('autoprefixer')
const cssnano = require('cssnano')

/**
 * PostCSS config
 */
module.exports = {
  plugins: [
    // Add vendor prefixes
    autoprefixer({ env: 'stylesheets' }),

    // Always minify CSS
    cssnano()
  ]
}
