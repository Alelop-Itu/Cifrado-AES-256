// Punto de entrada: splash → menú principal → pantallas de la terminal.
import React, { useState } from 'react';
import { Platform, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import EncryptScreen from './src/screens/EncryptScreen';
import DecryptScreen from './src/screens/DecryptScreen';
import VaultScreen from './src/screens/VaultScreen';
import AboutScreen from './src/screens/AboutScreen';
import { Cursor, TermButton, TermText } from './src/components/ui';
import { colors } from './src/theme';

const TITLES = {
  enc: 'CIFRAR MENSAJE',
  dec: 'DESCIFRAR MENSAJE',
  vault: 'BÓVEDA LOCAL',
  about: 'PROTOCOLO DE SEGURIDAD',
};

// Líneas horizontales tenues que imitan un monitor CRT.
function Scanlines() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: 300 }).map((_, i) => (
        <View key={i} style={styles.scanline} />
      ))}
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('splash');
  const [incoming, setIncoming] = useState(null);

  const openFromVault = (data) => {
    setIncoming(data);
    setScreen('dec');
  };

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <HomeScreen onNavigate={setScreen} />;
      case 'enc':
        return <EncryptScreen />;
      case 'dec':
        return <DecryptScreen incoming={incoming} />;
      case 'vault':
        return <VaultScreen onOpen={openFromVault} />;
      case 'about':
        return <AboutScreen />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      {screen === 'splash' ? (
        <SplashScreen onFinish={() => setScreen('home')} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.frame}>
            {screen !== 'home' && (
              <View style={styles.header}>
                <TermButton title="< MENÚ" onPress={() => setScreen('home')} />
                <TermText style={styles.headerTitle}>{TITLES[screen]}</TermText>
              </View>
            )}
            {renderScreen()}
            <TermText style={styles.footer}>
              C·I·A: CONFIDENCIALIDAD · INTEGRIDAD · DISPONIBILIDAD <Cursor />
            </TermText>
          </View>
        </ScrollView>
      )}
      <Scanlines />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 50,
  },
  content: { padding: 16, paddingBottom: 48, alignItems: 'center' },
  // En pantallas anchas (navegador) el contenido no pasa de 560 px.
  frame: { width: '100%', maxWidth: 560 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  headerTitle: { fontWeight: 'bold', letterSpacing: 1, marginTop: 8, marginLeft: 4, flexShrink: 1 },
  footer: { color: colors.dim, fontSize: 11, textAlign: 'center', marginTop: 8 },
  scanline: { height: 2, marginBottom: 4, backgroundColor: 'rgba(0, 0, 0, 0.18)' },
});