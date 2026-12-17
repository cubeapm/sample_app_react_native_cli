import React, {useState} from 'react';
import {FlatList, Pressable, ScrollView, Text, TextInput, View} from 'react-native';
import {api, Product} from '../api';
import {useShop} from '../shop';
import {Loading, price, styles} from './common';

export function ProductsScreen({onOpen}: {onOpen: (product: Product) => void}) {
  return (
    <Loading load={api.products}>
      {products => (
        <FlatList
          testID="products"
          data={products}
          keyExtractor={p => String(p.id)}
          renderItem={({item}) => (
            <Pressable testID={`product-${item.id}`} style={styles.row} onPress={() => onOpen(item)}>
              <View style={styles.rowText}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.caption}>{item.description}</Text>
              </View>
              <Text>{price(item.price)}</Text>
            </Pressable>
          )}
        />
      )}
    </Loading>
  );
}

export function ProductScreen({id, onBack}: {id: number; onBack: () => void}) {
  const shop = useShop();
  return (
    <ScrollView>
      <Pressable onPress={onBack} testID="back">
        <Text style={styles.padded}>‹ Products</Text>
      </Pressable>
      <Loading load={() => api.product(id)}>
        {product => (
          <View>
            <Text style={styles.title}>{product.name}</Text>
            <Text style={styles.padded}>{product.description}</Text>
            <Text style={[styles.padded, styles.name]}>{price(product.price)}</Text>
            <Pressable testID="add-to-cart" style={styles.button} onPress={() => shop.add(product)}>
              <Text style={styles.buttonText}>Add to cart</Text>
            </Pressable>
          </View>
        )}
      </Loading>
    </ScrollView>
  );
}

export function CartScreen() {
  const shop = useShop();
  const [status, setStatus] = useState<string>();
  const [busy, setBusy] = useState(false);
  const items = [...shop.cart].sort(([a], [b]) => a.id - b.id);

  const checkout = async () => {
    setBusy(true);
    const order = await shop.checkout();
    setStatus(order ? `Order ${order.orderId} placed.` : 'Checkout failed. Try again later.');
    setBusy(false);
  };

  return (
    <ScrollView>
      <Text style={styles.title}>Cart</Text>
      {items.length === 0 && <Text style={styles.padded}>Your cart is empty.</Text>}
      {items.map(([product, quantity]) => (
        <View key={product.id} style={styles.row}>
          <Text style={[styles.rowText, styles.name]}>
            {quantity} × {product.name}
          </Text>
          <Text>{price(product.price * quantity)}</Text>
          <Pressable onPress={() => shop.remove(product)}>
            <Text style={styles.padded}>Remove</Text>
          </Pressable>
        </View>
      ))}
      {items.length > 0 && (
        <>
          <Text style={[styles.padded, styles.name]}>Total {price(shop.cartTotal)}</Text>
          <Pressable
            testID="checkout"
            disabled={busy}
            style={[styles.button, busy && styles.buttonDisabled]}
            onPress={checkout}>
            <Text style={styles.buttonText}>Check out</Text>
          </Pressable>
        </>
      )}
      {status && (
        <Text testID="checkout-status" style={styles.padded}>
          {status}
        </Text>
      )}
    </ScrollView>
  );
}

export function AccountScreen() {
  const shop = useShop();
  const [username, setUsername] = useState('');
  const trimmed = username.trim();

  return (
    <View>
      <Text style={styles.title}>Account</Text>
      {shop.user ? (
        <>
          <Text style={styles.padded}>Signed in as {shop.user}</Text>
          <Pressable testID="sign-out" style={styles.button} onPress={() => shop.signOut()}>
            <Text style={styles.buttonText}>Sign out</Text>
          </Pressable>
        </>
      ) : (
        <>
          <TextInput
            testID="username"
            style={styles.input}
            placeholder="Username"
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={setUsername}
          />
          <Pressable
            testID="sign-in"
            disabled={!trimmed}
            style={[styles.button, !trimmed && styles.buttonDisabled]}
            onPress={() => shop.signIn(trimmed)}>
            <Text style={styles.buttonText}>Sign in</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
