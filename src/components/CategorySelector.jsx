import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export const CATEGORIES = ['Residuos Sólidos', 'Vertimiento', 'Arbolado', 'Ruido'];

function CategorySelector({ selected, onSelect }) {
  return (
    <View style={styles.container}>
      {CATEGORIES.map((category) => {
        const isActive = selected === category;
        return (
          <TouchableOpacity
            key={category}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onSelect(category)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {category}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2E7D32',
    backgroundColor: '#FFFFFF',
  },
  chipActive: { backgroundColor: '#2E7D32' },
  chipText: { color: '#2E7D32', fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
});

export default React.memo(CategorySelector);