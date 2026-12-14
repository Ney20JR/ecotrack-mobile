import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

// RT-03.4: React.memo evita re-render si las props no cambian
function IncidentCard({ item, onDelete }) {
  return (
    <View style={styles.card}>
      <Image source={{ uri: item.photoUri }} style={styles.thumbnail} />
      <View style={styles.info}>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.meta}>
          📍 {item.location.latitude.toFixed(5)}, {item.location.longitude.toFixed(5)}
          {'  '}(±{item.location.accuracy} m)
        </Text>
        <Text style={styles.meta}>🕒 {item.createdAt}</Text>
      </View>
      <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(item.id)}>
        <Text style={styles.deleteText}>🗑</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    elevation: 2,
    alignItems: 'center',
  },
  thumbnail: { width: 80, height: 60, borderRadius: 6, backgroundColor: '#DDD' },
  info: { flex: 1, marginLeft: 10 },
  category: { fontWeight: '700', color: '#2E7D32' },
  description: { color: '#333', marginVertical: 2 },
  meta: { fontSize: 11, color: '#666' },
  deleteBtn: { padding: 8 },
  deleteText: { fontSize: 20 },
});

export default React.memo(IncidentCard);