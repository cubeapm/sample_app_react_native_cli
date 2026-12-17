import {useSyncExternalStore} from 'react';
import NewRelic from 'newrelic-react-native-agent';
import {api, ApiError, Order, Product} from './api';

/** Checkout was rejected, e.g. because an item is out of stock. */
export class CheckoutError extends Error {
  constructor(public apiError: ApiError) {
    super(`checkout failed: ${apiError.message}`);
    this.name = 'CheckoutError';
  }
}

type State = {user: string | null; cart: Map<Product, number>};

let state: State = {user: null, cart: new Map()};
const listeners = new Set<() => void>();

function update(changes: Partial<State>) {
  state = {...state, ...changes};
  listeners.forEach(listener => listener());
}

/** App-wide state: who is signed in and what is in the cart. */
export const shop = {
  get user() {
    return state.user;
  },

  get cart() {
    return state.cart;
  },

  get cartTotal() {
    let total = 0;
    state.cart.forEach((quantity, product) => (total += product.price * quantity));
    return total;
  },

  signIn(username: string) {
    update({user: username});
    console.log(`signed in as ${username}`);
    NewRelic.setUserId(username);
  },

  signOut() {
    console.log('signed out');
    NewRelic.setUserId('');
    update({user: null});
  },

  add(product: Product) {
    const cart = new Map(state.cart);
    cart.set(product, (cart.get(product) ?? 0) + 1);
    update({cart});
    console.log(`added ${product.name} to cart`);
    NewRelic.recordBreadcrumb(
      'addToCart',
      new Map<string, unknown>([
        ['productId', product.id],
        ['productName', product.name],
      ]),
    );
  },

  remove(product: Product) {
    const cart = new Map(state.cart);
    cart.delete(product);
    update({cart});
  },

  clearCart() {
    update({cart: new Map()});
  },

  /**
   * Places an order for everything in the cart. Returns the order, or null if
   * the backend rejected it (the reason is logged).
   */
  async checkout(): Promise<Order | null> {
    console.log(`checkout started: ${state.cart.size} items, total ${shop.cartTotal}`);
    try {
      const order = await api.checkout(state.cart);
      let items = 0;
      state.cart.forEach(quantity => (items += quantity));
      NewRelic.recordCustomEvent(
        'Purchase',
        'Purchase',
        new Map<string, unknown>([
          ['orderId', order.orderId],
          ['amount', order.amount],
          ['items', items],
        ]),
      );
      update({cart: new Map()});
      console.log(`order ${order.orderId} placed`);
      return order;
    } catch (e) {
      if (!(e instanceof ApiError)) {
        throw e;
      }
      const error = new CheckoutError(e);
      console.error(error.message);
      NewRelic.recordError(error, false, {status: e.status, cartTotal: shop.cartTotal});
      return null;
    }
  },
};

/** Re-renders the component when the shop's state changes. */
export function useShop() {
  useSyncExternalStore(
    listener => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
  return shop;
}
