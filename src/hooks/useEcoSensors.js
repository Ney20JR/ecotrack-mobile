import { useState, useRef, useEffect, useCallback } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

// RT-03.2: parámetros de compresión compartidos por cámara y galería
const IMAGE_OPTIONS = {
  mediaTypes: ['images'],
  allowsEditing: true, // necesario para que aspect [4, 3] se aplique en Android
  aspect: [4, 3],
  quality: 0.7,
};

export default function useEcoSensors() {
  const [photoUri, setPhotoUri] = useState(null);
  const [location, setLocation] = useState(null); // { latitude, longitude, accuracy }
  const [loadingLocation, setLoadingLocation] = useState(false);

  // RT-03.1: evita setState después de desmontar el componente
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // RT-03.5: permiso denegado -> informar y ofrecer ir a Ajustes si no se puede volver a pedir
  const handleDeniedPermission = useCallback((recurso, canAskAgain) => {
    if (canAskAgain === false) {
      Alert.alert(
        'Permiso requerido',
        `Denegaste el permiso de ${recurso}. Debes habilitarlo manualmente en los ajustes del sistema.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
        ]
      );
    } else {
      Alert.alert(
        'Permiso necesario',
        `Sin el permiso de ${recurso} no es posible completar esta acción. Inténtalo de nuevo y acepta el permiso.`
      );
    }
  }, []);

  // RF-02: cámara
  const takePhoto = useCallback(async () => {
    try {
      const { granted, canAskAgain } =
        await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        handleDeniedPermission('cámara', canAskAgain);
        return;
      }
      const result = await ImagePicker.launchCameraAsync(IMAGE_OPTIONS);
      if (!isMountedRef.current) return;
      if (!result.canceled) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      if (isMountedRef.current) {
        Alert.alert('Error', 'No se pudo abrir la cámara.');
      }
    }
  }, [handleDeniedPermission]);

  // RF-03: galería
  const pickFromGallery = useCallback(async () => {
    try {
      const { granted, canAskAgain } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!granted) {
        handleDeniedPermission('galería', canAskAgain);
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync(IMAGE_OPTIONS);
      if (!isMountedRef.current) return;
      if (!result.canceled) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      if (isMountedRef.current) {
        Alert.alert('Error', 'No se pudo abrir la galería.');
      }
    }
  }, [handleDeniedPermission]);

  // RF-04: GPS en primer plano
  const captureLocation = useCallback(async () => {
    try {
      const { granted, canAskAgain } =
        await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        handleDeniedPermission('ubicación', canAskAgain);
        return;
      }

      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        Alert.alert(
          'GPS desactivado',
          'Activa la ubicación del dispositivo para capturar las coordenadas.'
        );
        return;
      }

      if (isMountedRef.current) setLoadingLocation(true);
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Si el componente se desmontó durante la consulta GPS, no tocamos el estado
      if (!isMountedRef.current) return;
      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: Math.round(position.coords.accuracy ?? 0),
      });
    } catch (error) {
      if (isMountedRef.current) {
        Alert.alert('Error', 'No se pudo obtener la ubicación. Intenta de nuevo.');
      }
    } finally {
      if (isMountedRef.current) setLoadingLocation(false);
    }
  }, [handleDeniedPermission]);

  // Limpia foto y ubicación (se usa tras guardar un reporte)
  const resetSensors = useCallback(() => {
    setPhotoUri(null);
    setLocation(null);
  }, []);

  return {
    photoUri,
    location,
    loadingLocation,
    takePhoto,
    pickFromGallery,
    captureLocation,
    resetSensors,
  };
}