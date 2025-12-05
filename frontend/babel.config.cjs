// babel.config.cjs
module.exports = (api) => {
  // Cache the configuration
  api.cache(true);

  const isTest = process.env.NODE_ENV === 'test';

  const presets = [
    ['@babel/preset-env', {
      targets: isTest ? { node: 'current' } : '> 0.25%, not dead',
      useBuiltIns: 'entry',
      corejs: 3,
      modules: isTest ? 'commonjs' : false,
      shippedProposals: true
    }],
    ['@babel/preset-react', {
      runtime: 'automatic',
      development: process.env.NODE_ENV === 'development',
    }],
  ];

  const plugins = [
    '@babel/plugin-transform-runtime',
    '@babel/plugin-transform-class-properties',
    '@babel/plugin-syntax-import-meta',
    '@babel/plugin-transform-optional-chaining',
    '@babel/plugin-transform-nullish-coalescing-operator',
  ];

  return {
    presets,
    plugins,
  };
};