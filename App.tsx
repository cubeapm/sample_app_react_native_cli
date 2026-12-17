import React, {useEffect, useState} from 'react';
import {Linking, Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {findScenario, runScenario} from './src/scenarios';
import {AccountScreen, CartScreen, ProductScreen, ProductsScreen} from './src/screens/ShopScreens';
import {ScenariosScreen} from './src/screens/ScenariosScreen';

const tabs = [
  {id: 'products', label: 'Shop'},
  {id: 'cart', label: 'Cart'},
  {id: 'account', label: 'Account'},
  {id: 'scenarios', label: 'Scenarios'},
] as const;

type TabId = (typeof tabs)[number]['id'];

export default function App() {
  const [tab, setTab] = useState<TabId>('products');
  const [productId, setProductId] = useState<number | null>(null);
  const [deepLinkResult, setDeepLinkResult] = useState<string>();

  // cubeshop-reactnative-cli://scenario/<id> runs a scenario and shows the outcome.
  useEffect(() => {
    const handle = async (url: string | null | undefined) => {
      const match = url?.match(/^cubeshop-reactnative-cli:\/\/scenario\/([\w-]+)/);
      const scenario = match && findScenario(match[1]);
      if (scenario) {
        const outcome = await runScenario(scenario.id);
        setDeepLinkResult(`${scenario.title}: ${outcome}`);
      }
    };
    Linking.getInitialURL().then(handle);
    const subscription = Linking.addEventListener('url', ({url}) => handle(url));
    return () => subscription.remove();
  }, []);

  let screen: React.ReactNode;
  if (tab === 'products' && productId !== null) {
    screen = <ProductScreen id={productId} onBack={() => setProductId(null)} />;
  } else if (tab === 'products') {
    screen = <ProductsScreen onOpen={p => setProductId(p.id)} />;
  } else if (tab === 'cart') {
    screen = <CartScreen />;
  } else if (tab === 'account') {
    screen = <AccountScreen />;
  } else {
    screen = <ScenariosScreen />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.container}>
        <View style={styles.screen}>{screen}</View>
        {deepLinkResult && (
          <Pressable testID="deep-link-result" style={styles.toast} onPress={() => setDeepLinkResult(undefined)}>
            <Text>{deepLinkResult}</Text>
          </Pressable>
        )}
        <View style={styles.tabBar}>
          {tabs.map(t => (
            <Pressable key={t.id} testID={`tab-${t.id}`} style={styles.tab} onPress={() => setTab(t.id)}>
              <Text style={[styles.tabLabel, tab === t.id && styles.tabSelected]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: 'white'},
  screen: {flex: 1},
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#ccc',
  },
  tab: {flex: 1, alignItems: 'center', paddingVertical: 14},
  tabLabel: {fontSize: 15, color: '#555'},
  tabSelected: {color: '#4f46e5', fontWeight: '700'},
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 70,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#eef',
  },
});
