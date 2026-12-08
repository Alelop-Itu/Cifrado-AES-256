// Pantalla de arranque: logo ASCII, secuencia de diagnóstico,
// barra de carga y "PULSA PARA CONTINUAR".
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Cursor, TermText } from '../components/ui';
import { colors } from '../theme';

const LOGO = [
  ' ██████╗██╗███████╗',
  '██╔════╝██║██╔════╝',
  '██║     ██║█████╗  ',
  '██║     ██║██╔══╝  ',
  '╚██████╗██║██║     ',
  ' ╚═════╝╚═╝╚═╝  -77',
];

const BOOT_LINES = [
  'VERIFICANDO MEMORIA ............. OK',
  'CARGANDO MÓDULO AES-256 ......... OK',
  'CARGANDO HMAC-SHA256 ............ OK',
  'DERIVACIÓN PBKDF2 ............... OK',
  'GENERADOR ALEATORIO SEGURO ...... OK',
  'MONTANDO BÓVEDA LOCAL ........... OK',
  'MODO SIN CONEXIÓN ............... ACTIVO',
];

const BAR_SIZE = 20;

export default function SplashScreen({ onFinish }) {
  const [step, setStep] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;
  const done = step >= BOOT_LINES.length;

  // El logo aparece con un desvanecimiento.
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: false }).start();
  }, [fade]);

  // Las líneas de diagnóstico aparecen una por una.
  useEffect(() => {
    if (done) return undefined;
    const t = setTimeout(() => setStep((s) => s + 1), 320);
    return () => clearTimeout(t);
  }, [step, done]);

  const progress = Math.round((step / BOOT_LINES.length) * BAR_SIZE);
  const percent = Math.round((step / BOOT_LINES.length) * 100);

  return (
    // Tocar en cualquier parte salta al menú (cuando ya terminó la carga).
    <Pressable style={styles.screen} onPress={() => done && onFinish()}>
      <Animated.View style={{ opacity: fade, alignItems: 'center' }}>
        {LOGO.map((line, i) => (
          <TermText key={i} style={styles.logo}>{line}</TermText>
        ))}
        <TermText style={styles.subtitle}>TERMINAL DE CIFRADO PERSONAL</TermText>
        <TermText style={styles.version}>v1.0 · PROTOCOLO FO1</TermText>
      </Animated.View>

      <View style={styles.bootBox}>
        {BOOT_LINES.slice(0, step).map((line) => (
          <TermText key={line} style={styles.boot}>{line}</TermText>
        ))}
        {!done && <Cursor />}
      </View>

      <TermText style={styles.bar}>
        [{'█'.repeat(progress)}{'░'.repeat(BAR_SIZE - progress)}] {percent}%
      </TermText>

      {done && (
        <View style={styles.continueRow}>
          <TermText style={styles.continue}>{'> PULSA PARA CONTINUAR '}</TermText>
          <Cursor />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  logo: { fontSize: 16, lineHeight: 18, fontWeight: 'bold' },
  subtitle: { marginTop: 16, letterSpacing: 3, fontSize: 13 },
  version: { color: colors.dim, fontSize: 11, marginTop: 4 },
  bootBox: { marginTop: 28, minHeight: 150, width: '100%', maxWidth: 340 },
  boot: { color: colors.dim, fontSize: 12, marginBottom: 3 },
  bar: { marginTop: 16, fontSize: 13 },
  continueRow: { flexDirection: 'row', marginTop: 24 },
  continue: { fontWeight: 'bold', letterSpacing: 1 },
});