const path = require('path');

const { merge } = require('webpack-merge');
const getBaseConfiguration = require('centreon-frontend/packages/frontend-config/webpack/base');
const getModuleConfiguration = require('centreon-frontend/packages/frontend-config/webpack/patch/module');

const moduleFederationConfiguration = require('./moduleFederation.json');
const { CleanWebpackPlugin } = require("clean-webpack-plugin");

const baseOutputPath = path.resolve(`${__dirname}../../static`);

// const moduleConfiguration = getModuleConfiguration({
//   assetPublicPath: 'modules/phone/static/',
//   federatedComponentConfiguration: moduleFederationConfiguration,
//   outputPath: baseOutputPath,
// });

const fs = require('fs');
// const { CleanWebpackPlugin } = require('clean-webpack-plugin');

class CentreonModulePlugin {
  constructor(federatedComponentConfiguration) {
    this.federatedComponentConfiguration = federatedComponentConfiguration;
  }

  apply(compiler) {
    compiler.hooks.done.tap('CentreonModulePlugin', (stats) => {
      const newFederatedComponentConfiguration = {
        ...this.federatedComponentConfiguration,
        remoteEntry: Object.keys(stats.compilation.assets).find((assetName) =>
          assetName.match(/(^remoteEntry)\S+.js$/),
        ),
      };

      if (!fs.existsSync(compiler.options.output.path)) {
        fs.mkdirSync(compiler.options.output.path);
      }

      fs.writeFileSync(
        `${compiler.options.output.path}/moduleFederation.json`,
        JSON.stringify(newFederatedComponentConfiguration, null, 2),
      );
    });
  }
}
const assetPublicPath = 'modules/sipmontopology/static/';

const moduleConfiguration = {
  output: {
    library: '[chunkhash:8]',
    path: baseOutputPath,
    uniqueName: `wpJsonp-${assetPublicPath}`,
  },
  plugins: [
    new CleanWebpackPlugin({
      cleanOnceBeforeBuildPatterns: [`${baseOutputPath}/**/*.js`],
      dangerouslyAllowCleanPatternsOutsideProject: true,
      dry: false,
    }),
    new CentreonModulePlugin(moduleFederationConfiguration),
  ],
  // module: {
  //     rules: [
  //         {
  //             test: /\.(png|jpe?g|gif)$/i,
  //             use: [
  //                 {
  //                     loader: 'file-loader',
  //                 },
  //             ],
  //         },
  //     ],
  // },
}

const entries = {
  'pages/home/sipmontopology/index': './pages/home/sipmontopology/index.tsx',
};

module.exports = (jscTransformConfiguration) =>
  merge(
    getBaseConfiguration({
      jscTransformConfiguration,
      moduleFederationConfig: {
        exposes: {
          './sipmontopology': './pages/home/sipmontopology/index',
        },
      },
      moduleName: 'sipmontopology',
    }),
    moduleConfiguration,
    {
      entry: entries,
      module: {
        rules: [
          {
            test: /\.css$/,
            use: ['style-loader', 'css-loader'],
          },
        ],
      },
      performance: {
        hints: false,
        maxEntrypointSize: 512000,
        maxAssetSize: 512000
      }
    },
  );
