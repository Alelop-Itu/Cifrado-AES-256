// Componentes visuales reutilizables con estética de terminal retro.
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, mono } from '../theme';

export function TermText({ style, children, ...props }) {
  return (
    <Text style={[styles.text, style]} {...props}>
      {children}
    </Text>
  );
}

export function Label({ children }) {
  return <TermText style={styles.label}>{'> '}{children}</TermText>;
}

export function Panel({ children, style }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function TermButton({ title, onPress, disabled, variant = 'normal' }) {
  const color = variant === 'danger' ? colors.red : colors.green;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { borderColor: color, opacity: disabled ? 0.4 : 1 },
        pressed && { backgroundColor: color },
      ]}
    >
      {({ pressed }) => (
        <TermText style={[styles.buttonText, { color: pressed ? colors.bg : color }]}>
          [ {title} ]
        </TermText>
      )}
    </Pressable>
  );
}

export function TermInput(props) {
  return (
    <TextInput
      placeholderTextColor={colors.dim}
      selectionColor={colors.green}
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      style={[styles.input, props.multiline && styles.multiline, props.style]}
    />
  );
}

// Cursor parpadeante "█".
export function Cursor() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setVisible((v) => !v), 500);
    return () => clearInterval(t);
  }, []);
  return <TermText style={{ opacity: visible ? 1 : 0 }}>█</TermText>;
}

// Línea de estado: verde = ok, ámbar = aviso, rojo = error.
export function StatusLine({ status }) {
  if (!status) return null;
  const color = { ok: colors.green, warn: colors.amber, error: colors.red }[status.type] || colors.dim;
  return <TermText style={[styles.status, { color, borderColor: color }]}>{status.text}</TermText>;
}

export function Row({ children }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  text: {
    color: colors.green,
    fontFamily: mono,
    fontSize: 14,
    // Brillo de fósforo alrededor del texto.
    textShadowColor: 'rgba(51, 255, 102, 0.45)',
    textShadowRadius: 6,
    textShadowOffset: { width: 0, height: 0 },
  },
  label: { color: colors.dim, marginTop: 12, marginBottom: 4, letterSpacing: 1 },
  panel: {
    borderWidth: 1,
    borderColor: colors.faint,
    backgroundColor: colors.panel,
    padding: 12,
    marginBottom: 12,
  },
  button: { borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12, marginTop: 8, marginRight: 8 },
  buttonText: { fontWeight: 'bold', letterSpacing: 1, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: colors.dim,
    color: colors.green,
    fontFamily: mono,
    fontSize: 14,
    padding: 10,
    backgroundColor: colors.bg,
  },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
  status: { marginTop: 10, borderLeftWidth: 3, paddingLeft: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});