import React, {useEffect, useState} from 'react';
import {ActivityIndicator, StyleSheet, Text} from 'react-native';

export const price = (value: number) => `$${value.toFixed(2)}`;

/** Loads something once and shows a spinner, the content, or the error. */
export function Loading<T>({
  load,
  children,
}: {
  load: () => Promise<T>;
  children: (value: T) => React.ReactNode;
}) {
  const [result, setResult] = useState<{value?: T; error?: string}>();
  useEffect(() => {
    load().then(
      value => setResult({value}),
      e => setResult({error: (e as Error).message}),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!result) {
    return <ActivityIndicator style={styles.spinner} />;
  }
  if (result.error !== undefined) {
    return <Text style={styles.padded}>Could not load: {result.error}{'\n'}Is the backend running?</Text>;
  }
  return <>{children(result.value as T)}</>;
}

export const styles = StyleSheet.create({
  spinner: {marginTop: 40},
  padded: {padding: 16, fontSize: 16},
  title: {fontSize: 28, fontWeight: '700', paddingHorizontal: 16, paddingVertical: 12},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
  },
  rowText: {flex: 1},
  name: {fontSize: 17},
  caption: {fontSize: 13, color: '#666'},
  button: {
    backgroundColor: '#4f46e5',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignSelf: 'flex-start',
    margin: 16,
  },
  buttonDisabled: {opacity: 0.5},
  buttonText: {color: 'white', fontSize: 16, fontWeight: '600'},
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginHorizontal: 16,
    padding: 10,
    fontSize: 16,
  },
});
