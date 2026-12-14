import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  StyleSheet,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

import useEcoSensors from './src/hooks/useEcoSensors';
import CategorySelector from './src/components/CategorySelector';
import IncidentCard from './src/components/IncidentCard';

export default function App() {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Residuos Sólidos');
  const [incidents, setIncidents] = useState([]);

  const {
    photoUri,
    location,
    loadingLocation,
    takePhoto,
    pickFromGallery,
    captureLocation,
    resetSensors,
  } = useEcoSensors();

  // RF-05: validación y registro local
  const handleSave = useCallback(() => {
    if (!description.trim()) {
      Alert.alert('Falta información', 'Escribe una descripción del hallazgo.');
      return;
    }
    if (!photoUri) {
      Alert.alert('Falta información', 'Adjunta una fotografía como evidencia.');
      return;
    }
    if (!location) {
      Alert.alert('Falta información', 'Captura las coordenadas GPS del incidente.');
      return;
    }

    const newIncident = {
      id: Date.now().toString(),
      description: description.trim(),
      category,
      photoUri,
      location,
      createdAt: new Date().toLocaleString('es-CO'),
    };

    // El reporte nuevo se agrega al inicio de la lista
    setIncidents((prev) => [newIncident, ...prev]);

    // Limpiar formulario
    setDescription('');
    setCategory('Residuos Sólidos');
    resetSensors();
  }, [description, category, photoUri, location, resetSensors]);

  // RF-06: eliminar con confirmación.
  // Usa setState funcional y no depende de `incidents`, por eso la
  // referencia es estable y React.memo en IncidentCard funciona (RT-03.4).
  const handleDelete = useCallback((id) => {
    Alert.alert('Eliminar reporte', '¿Seguro que deseas eliminar este reporte?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => setIncidents((prev) => prev.filter((i) => i.id !== id)),
      },
    ]);
  }, []);

  // RT-03.4: renderItem memoizado
  const renderItem = useCallback(
    ({ item }) => <IncidentCard item={item} onDelete={handleDelete} />,
    [handleDelete]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  // Formulario: va como cabecera de la FlatList (se pasa como elemento,
  // no como componente, para que el TextInput no pierda el foco al escribir)
  const formHeader = (
    <View>
      <Text style={styles.title}>🌿 EcoTrack Mobile</Text>
      <Text style={styles.subtitle}>Reporte de incidentes ambientales</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Descripción del hallazgo</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Acumulación de escombros en la esquina"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Text style={styles.label}>Categoría</Text>
        <CategorySelector selected={category} onSelect={setCategory} />

        <Text style={styles.label}>Evidencia fotográfica</Text>
        <View style={styles.row}>
          <TouchableOpacity style={styles.btnSecondary} onPress={takePhoto}>
            <Text style={styles.btnSecondaryText}>📷 Cámara</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnSecondary} onPress={pickFromGallery}>
            <Text style={styles.btnSecondaryText}>🖼 Galería</Text>
          </TouchableOpacity>
        </View>
        {photoUri && <Image source={{ uri: photoUri }} style={styles.preview} />}

        <Text style={styles.label}>Ubicación</Text>
        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={captureLocation}
          disabled={loadingLocation}
        >
          {loadingLocation ? (
            <ActivityIndicator color="#2E7D32" />
          ) : (
            <Text style={styles.btnSecondaryText}>📍 Capturar Ubicación</Text>
          )}
        </TouchableOpacity>
        {location && (
          <Text style={styles.coords}>
            Lat: {location.latitude.toFixed(5)} | Lon: {location.longitude.toFixed(5)}
            {'\n'}Margen de error: ±{location.accuracy} m
          </Text>
        )}

        <TouchableOpacity style={styles.btnPrimary} onPress={handleSave}>
          <Text style={styles.btnPrimaryText}>Guardar reporte</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Reportes registrados ({incidents.length})</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <ExpoStatusBar style="dark" />
      {/* RT-03.3: virtualización con FlatList (sin ScrollView + map) */}
      <FlatList
        data={incidents}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={7}
        removeClippedSubviews={true}
        ListHeaderComponent={formHeader}
        ListEmptyComponent={
          <Text style={styles.empty}>Aún no hay reportes registrados.</Text>
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F8E9',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 50,
  },
  listContent: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '800', color: '#1B5E20' },
  subtitle: { color: '#558B2F', marginBottom: 12 },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    elevation: 2,
  },
  label: { fontWeight: '700', marginTop: 10, marginBottom: 4, color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#BDBDBD',
    borderRadius: 8,
    padding: 10,
    minHeight: 50,
    textAlignVertical: 'top',
  },
  row: { flexDirection: 'row', gap: 8 },
  btnSecondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#2E7D32',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  btnSecondaryText: { color: '#2E7D32', fontWeight: '600' },
  preview: { width: '100%', height: 180, borderRadius: 8, marginTop: 8 },
  coords: { marginTop: 6, color: '#444', fontSize: 13 },
  btnPrimary: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  btnPrimaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1B5E20', marginBottom: 8 },
  empty: { textAlign: 'center', color: '#757575', marginTop: 20 },
});