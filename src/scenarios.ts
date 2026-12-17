import NewRelic from 'newrelic-react-native-agent';
import {api} from './api';
import {shop} from './shop';

/**
 * Everything the app can be asked to do on purpose, to show how each case
 * looks in CubeAPM. Each scenario can be run from the Scenarios tab or with a
 * deep link: cubeshop-reactnative-cli://scenario/<id> (see README).
 */
export const scenarios = [
  {id: 'http-success', title: 'Successful request', details: 'GET /products: 200.'},
  {id: 'http-not-found', title: 'Not found', details: 'GET /products/999: 404.'},
  {id: 'http-server-error', title: 'Server error', details: 'GET /status/500: 500.'},
  {id: 'http-slow', title: 'Slow request', details: 'GET /delay/3000: 200 after 3 s.'},
  {id: 'http-timeout', title: 'Timeout', details: 'GET /delay/15000; the app gives up after 5 s.'},
  {id: 'http-unreachable', title: 'Unreachable host', details: 'GET https://unreachable.invalid: DNS fails.'},
  {id: 'checkout-success', title: 'Checkout', details: 'Buys Espresso Beans: backend calls payments.'},
  {id: 'checkout-failure', title: 'Failed checkout', details: 'Buys the sold-out mug: 409, handled error.'},
  {id: 'sign-in', title: 'Sign in', details: 'Signs in as demo-user.'},
  {id: 'logs', title: 'Logs', details: 'Writes one log at each level.'},
  {id: 'handled-exception', title: 'Handled error', details: 'Catches a SyntaxError from JSON.parse.'},
  {id: 'crash', title: 'Crash', details: 'Throws an uncaught error. The report is sent on the next launch.'},
] as const;

export type ScenarioId = (typeof scenarios)[number]['id'];

export function findScenario(id: string) {
  return scenarios.find(s => s.id === id);
}

/** Runs a scenario and returns a short description of what happened. */
export async function runScenario(id: ScenarioId): Promise<string> {
  console.log(`running scenario ${id}`);
  switch (id) {
    case 'http-success':
      return request(async () => `Got ${(await api.products()).length} products`);
    case 'http-not-found':
      return request(async () => (await api.product(999)).name);
    case 'http-server-error':
      return request(async () => JSON.stringify(await api.backend('/status/500')));
    case 'http-slow':
      return request(async () => JSON.stringify(await api.backend('/delay/3000')));
    case 'http-timeout':
      return request(async () => JSON.stringify(await api.backend('/delay/15000')));
    case 'http-unreachable':
      return request(async () => JSON.stringify(await api.get('https://unreachable.invalid/')));
    case 'checkout-success':
      return checkout(1);
    case 'checkout-failure':
      return checkout(4);
    case 'sign-in':
      shop.signIn('demo-user');
      return 'Signed in as demo-user';
    case 'logs':
      console.debug('debug log from the logs scenario');
      console.info('info log from the logs scenario');
      console.warn('warning log from the logs scenario');
      console.error('error log from the logs scenario');
      // The agent sends console output like the above as logs. To add
      // attributes of your own, use its log API.
      NewRelic.logAttributes({level: 'INFO', message: 'log with attributes', scenario: 'logs', attempt: 1});
      return 'Wrote 5 logs';
    case 'handled-exception':
      try {
        JSON.parse('not a number');
        return 'No error';
      } catch (e) {
        console.warn(`could not parse quantity: ${e}`);
        NewRelic.recordError(e as Error, false, {input: 'not a number'});
        return `Caught ${(e as Error).name}`;
      }
    case 'crash':
      // Thrown outside this call, like a real bug in a tap handler.
      setTimeout(() => {
        throw new Error('Sample crash from the crash scenario');
      });
      return 'Crashing';
  }
}

async function request(block: () => Promise<string>): Promise<string> {
  try {
    return await block();
  } catch (e) {
    console.warn(`request failed: ${e}`);
    return `Failed: ${(e as Error).message}`;
  }
}

function checkout(productId: number): Promise<string> {
  return request(async () => {
    shop.clearCart();
    shop.add(await api.product(productId));
    const order = await shop.checkout();
    return order ? `Order ${order.orderId} placed` : 'Checkout failed';
  });
}
