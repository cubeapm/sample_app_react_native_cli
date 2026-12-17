import React, {useState} from 'react';
import {FlatList, Pressable, Text, View} from 'react-native';
import {runScenario, scenarios, ScenarioId} from '../scenarios';
import {styles} from './common';

export function ScenariosScreen() {
  const [results, setResults] = useState<Partial<Record<ScenarioId, string>>>({});

  const run = async (id: ScenarioId) => {
    setResults(r => ({...r, [id]: 'Running…'}));
    const outcome = await runScenario(id);
    setResults(r => ({...r, [id]: outcome}));
  };

  return (
    <FlatList
      testID="scenarios"
      data={scenarios}
      keyExtractor={s => s.id}
      ListHeaderComponent={<Text style={styles.title}>Scenarios</Text>}
      renderItem={({item}) => (
        <Pressable testID={`scenario-${item.id}`} style={styles.row} onPress={() => run(item.id)}>
          <View style={styles.rowText}>
            <Text style={styles.name}>{item.title}</Text>
            <Text style={styles.caption}>{results[item.id] ?? item.details}</Text>
          </View>
        </Pressable>
      )}
    />
  );
}
