/**
 * @format
 */

import { AppRegistry, Platform } from 'react-native';
import NewRelic from 'newrelic-react-native-agent';
import {
  NEW_RELIC_ANDROID_APP_TOKEN,
  NEW_RELIC_IOS_APP_TOKEN,
  NEW_RELIC_COLLECTOR_ADDRESS,
} from '@env';
import App from './App';
import { name as appName, version } from './app.json';

// Android and iOS builds report as separate apps, each with its own token.
const appToken =
  Platform.OS === 'ios' ? NEW_RELIC_IOS_APP_TOKEN : NEW_RELIC_ANDROID_APP_TOKEN;

if (appToken && NEW_RELIC_COLLECTOR_ADDRESS) {
  NewRelic.startAgent(appToken, {
    // Send everything (data and crash reports) to CubeAPM.
    collectorAddress: NEW_RELIC_COLLECTOR_ADDRESS,
    crashCollectorAddress: NEW_RELIC_COLLECTOR_ADDRESS,
  });
  NewRelic.setJSAppVersion(version);
} else {
  console.warn('New Relic is not configured: see .env.example');
}

AppRegistry.registerComponent(appName, () => App);
