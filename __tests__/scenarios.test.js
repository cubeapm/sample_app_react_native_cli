const {readFileSync} = require('fs');
const {join} = require('path');
const {scenarios} = require('../src/scenarios');

// The agent is not needed to check the scenario list.
jest.mock('newrelic-react-native-agent', () => ({}));

test('scenario ids are unique', () => {
  const ids = scenarios.map(s => s.id);
  expect(new Set(ids).size).toBe(ids.length);
});

// iOS scripts run scenarios through Darwin notifications, which the app must
// register one by one (ios/CubeShop/ScenarioNotifications.swift).
test('the iOS app listens for every scenario', () => {
  const swift = readFileSync(join(__dirname, '../ios/CubeShop/ScenarioNotifications.swift'), 'utf8');
  const list = swift.match(/static let ids = \[([^\]]*)\]/)?.[1] ?? '';
  const swiftIds = [...list.matchAll(/"([\w-]+)"/g)].map(m => m[1]);
  expect(swiftIds.sort()).toEqual(scenarios.map(s => s.id).sort());
});
