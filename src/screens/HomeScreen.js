// Menú principal: estado del sistema + opciones de la terminal.
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { listEntries } from '../storage/vault';
import { Panel, TermText } from '../components/ui';
import { colors } from '../theme';

const OPTIONS = [
  { id: 'enc', code: '1', title: 'CIFRAR MENSAJE', desc: 'Protege un texto con AES-256 y una clave secreta.' },
  { id: 'dec', code: '2', title: 'DESCIFRAR MENSAJE', desc: 'Recupera un texto y verifica que no fue alterado.' },
  { id: 'vault', code: '3', title: 'BÓVEDA LOCAL', desc: 'Mensajes cifrados guardados en este dispositivo.' },
  { id: 'about', code: '4', title: 'PROTOCOLO DE SEGURIDAD', desc: 'Cómo protege la app tu información (C·I·A).' },
];

function pad(n) {
  return String(n).padStart(2, '0');
}

function MenuOption({ option, onPress }) {
  return (
    <Pressable onPress={onPress}>
      {({ pressed, hovered }) => {
        const active = pressed || hovered; // hovered funciona en el navegador
        return (
          <View style={[styles.option, active && styles.optionActive]}>
            <TermText style={[styles.optionTitle, active && { color: colors.bg }]}>
              {active ? '▶ ' : '  '}[{option.code}] {option.title}
            </TermText>
            <TermText style={[styles.optionDesc, active && { color: colors.bg }]}>{option.desc}</TermText>
          </View>
        );
      }}
    </Pressable>
  );
}

export default function HomeScreen({ onNavigate }) {
  const [now, setNow] = useState(new Date());
  const [count, setCount] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    listEntries().then((e) => setCount(e.length));
    return () => clearInterval(t);
  }, []);

  const date = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  return (
    <View>
      <TermText style={styles.title}>═══ CIF-77 · MENÚ PRINCIPAL ═══</TermText>
      <TermText style={styles.welcome}>BIENVENIDO, OPERADOR.</TermText>

      <Panel>
        <View style={styles.statusRow}>
          <TermText style={styles.statusLabel}>FECHA</TermText>
          <TermText>{date}  {time}</TermText>
        </View>
        <View style={styles.statusRow}>
          <TermText style={styles.statusLabel}>CIFRADO</TermText>
          <TermText>AES-256 + HMAC-SHA256</TermText>
        </View>
        <View style={styles.statusRow}>
          <TermText style={styles.statusLabel}>BÓVEDA</TermText>
          <TermText>{count} REGISTRO(S)</TermText>
        </View>
        <View style={styles.statusRow}>
          <TermText style={styles.statusLabel}>RED</TermText>
          <TermText style={{ color: colors.amber }}>NO REQUERIDA · OFFLINE</TermText>
        </View>
      </Panel>

      <TermText style={styles.prompt}>{'> SELECCIONA UNA OPCIÓN:'}</TermText>
      {OPTIONS.map((o) => (
        <MenuOption key={o.id} option={o} onPress={() => onNavigate(o.id)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginTop: 8 },
  welcome: { color: colors.dim, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  statusRow: { flexDirection: 'row', marginBottom: 4 },
  statusLabel: { color: colors.dim, width: 90 },
  prompt: { color: colors.dim, marginTop: 4, marginBottom: 8 },
  option: { borderWidth: 1, borderColor: colors.faint, padding: 12, marginBottom: 8 },
  optionActive: { backgroundColor: colors.green, borderColor: colors.green },
  optionTitle: { fontWeight: 'bold', letterSpacing: 1 },
  optionDesc: { color: colors.dim, fontSize: 12, marginTop: 4, marginLeft: 22 },
});