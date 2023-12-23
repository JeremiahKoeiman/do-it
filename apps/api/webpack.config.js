const { composePlugins, withNx } = require('@nx/webpack');
const path = require('path');
const glob = require('glob');
const TerserPlugin = require('terser-webpack-plugin');
const { TsconfigPathsPlugin } = require('tsconfig-paths-webpack-plugin');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');

// Nx plugins for webpack.
module.exports = composePlugins(withNx(), config => {
  const entryPoints = {};
  glob.sync('./apps/api/src/**/*.ts').forEach(file => {
    const entryName = path.relative('./apps/api/src', file);
    entryPoints[entryName] = file;
  });

  // Update the webpack config as needed here.
  // e.g. `config.plugins.push(new MyPlugin())`
  return {
    ...config,
    entry: entryPoints,
    output: {
      path: config.output.path,
      filename: '[name].js',
      clean: true
    },
    resolve: {
      extensions: ['.ts', '.js'],
      plugins: [
        new TsconfigPathsPlugin({
          configFile: './apps/api/tsconfig.json'
        })
      ]
    },
    module: {
      rules: [
        {
          test: /\.ts$/,
          use: 'ts-loader',
          exclude: /node_modules/
        }
      ]
    },
    plugins: [new CleanWebpackPlugin()],
    optimization: {
      minimize: true,
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            format: {
              comments: false
            }
          },
          extractComments: false
        })
      ]
    }
  };
});
