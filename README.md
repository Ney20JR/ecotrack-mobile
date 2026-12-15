# 🌿 EcoTrack Mobile

Aplicación móvil nativa (Android) para que los brigadistas de la Secretaría de Gestión Ambiental documenten en campo puntos de acumulación de residuos, vertimientos, arbolado y ruido. Funciona completamente en el dispositivo, captura evidencia fotográfica comprimida y registra coordenadas GPS con su margen de error.

**Taller #5 – Desarrollo móvil II (Expo SDK, optimización y compilación APK)**
Docente: Ing. Luis Eduardo Arango · Proyecto individual.

## Funcionalidades

- Clasificación del incidente (descripción y categoría: Residuos Sólidos, Vertimiento, Arbolado, Ruido).
- Captura de foto con la cámara y selección desde la galería.
- Georreferenciación GPS (latitud, longitud y margen de error en metros).
- Validación antes de guardar (descripción, foto y GPS obligatorios).
- Listado de reportes con miniatura, categoría, coordenadas y fecha/hora, con eliminación confirmada.
- Manejo de permisos denegados: la app no se cierra, informa y ofrece abrir los ajustes del sistema.

## Arquitectura de carpetas

```
ecotrack-mobile/
├── src/
│   ├── hooks/
│   │   └── useEcoSensors.js       # Permisos runtime, cámara, galería y GPS
│   └── components/
│       ├── CategorySelector.jsx   # Selector de categoría del incidente
│       └── IncidentCard.jsx       # Tarjeta multimedia memoizada (React.memo)
├── App.js                         # Pantalla principal + FlatList virtualizada
├── app.json                       # Paquete Android, permisos y plugins Expo
├── eas.json                       # Compilación en nube (perfil preview -> APK)
└── README.md
```

## Optimizaciones aplicadas

| Requisito | Implementación |
|---|---|
| Control de memory leaks | `isMountedRef` con cleanup en `useEffect` dentro de `useEcoSensors.js` |
| Compresión de imágenes | `quality: 0.7` y `aspect: [4, 3]` en cámara y galería |
| Virtualización de lista | `FlatList` con `keyExtractor`, `initialNumToRender` y `removeClippedSubviews` |
| Memoización de UI | `React.memo` en `IncidentCard` y `useCallback` en `renderItem` y `handleDelete` |
| Manejo de permisos | Validación de `granted` y `canAskAgain`, con `Linking.openSettings()` |

## Ejecución local

Requisitos: Node.js LTS y la app **Expo Go** en un teléfono físico (misma red Wi-Fi que el computador).

```bash
git clone https://github.com/Ney20JR/ecotrack-mobile.git
cd ecotrack-mobile
npm install
npx expo start
```

Escanea el QR con Expo Go (Android) o con la cámara (iPhone).

## Compilación del APK (EAS Build)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

El perfil `preview` de `eas.json` genera un `.apk` con `"distribution": "internal"` y `"buildType": "apk"`.

## Descarga del APK

- **Build en EAS:** https://expo.dev/accounts/chrisapon/projects/ecotrack-mobile/builds/9ed808aa-6200-421c-afb0-d0eda7df0682
- **GitHub Releases:** https://github.com/Ney20JR/ecotrack-mobile/releases/tag/v1.0.0

![Código QR de descarga](screenshots/qr-apk.png)

## Capturas de pantalla (desde el APK instalado en Android)

| Formulario | Reporte guardado |
|---|---|
| ![Formulario](screenshots/01-formulario.png) | ![Reporte guardado](screenshots/02-reporte-guardado.png) |

| Permiso de cámara denegado | Permiso de ubicación denegado |
|---|---|
| ![Cámara denegada](screenshots/03-permiso-camara.png) | ![Ubicación denegada](screenshots/04-permiso-ubicacion.png) |

## Evidencia del build

![Build exitoso en expo.dev](screenshots/05-build-eas.png)

## Autor

Proyecto desarrollado de forma individual por **Christian Andres Aponte**.
