/**
 * Babel config
 *
 * @type {import('@babel/core').ConfigFunction}
 */
module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        shippedProposals: true,
        exclude: ['transform-typeof-symbol']
      }
    ]
  ],

  assumptions: {
    arrayLikeIsIterable: true,
    constantReexports: true,
    ignoreFunctionLength: true,
    ignoreToPrimitiveHint: true,
    mutableTemplateObject: true,
    noClassCalls: true,
    noClassPrototypeAssign: true,
    noConstructorPrimitiveReturn: true,
    noDocumentAll: true,
    objectRestNoSymbols: true,
    privateFieldsAsProperties: true,
    pureGetters: true,
    setClassMethods: true,
    setComputedProperties: true,
    setPublicClassFields: true,
    setSpreadProperties: true,
    skipForOfIteratorClosing: true,
    superIsCallableConstructor: true
  },

  plugins: [
    ['@babel/plugin-transform-react-jsx', {
      pragma: 'h',
      // Since we're using an older version of Preact use the classic mode
      // (https://babeljs.io/docs/v8-migration#babel-preset-react)
      runtime: 'classic'
    }],
    ['polyfill-corejs3', {
      method: 'usage-global',
      version: require('./package.json').devDependencies['core-js']
    }]
  ],

  env: {
    test: {
      plugins: ['istanbul']
    }
  }
}
