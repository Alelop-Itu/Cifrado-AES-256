// Campo de clave con: ocultar/mostrar, generador de clave fuerte,
// medidor de robustez, huella de la clave y borrado automático.
import React, { useCallback, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { generateKey, keyFingerprint } from '../crypto/cipher';
import { evaluateKey } from '../crypto/keyStrength';
import { useAutoPurge, PURGE_SECONDS } from '../hooks/useAutoPurge';
import { Label, Row, TermButton, TermInput, TermText } from './ui';
import { colors } from '../theme';

export default function KeyField({ value, onChange, allowGenerate = false, onInfo }) {
  const [visible, setVisible] = useState(false);
  const clear = useCallback(() => onChange(''), [onChange]);
  useAutoPurge(value, clear);

  const strength = evaluateKey(value);
  const bar = '█'.repeat(strength.score) + '░'.repeat(5 - strength.score);

  const handleGenerate = async () => {
    const key = generateKey();
    onChange(key);
    setVisible(true);
    await Clipboard.setStringAsync(key);
    onInfo && onInfo({ type: 'warn', text: 'Clave generada y copiada. Compártela por un canal distinto al del mensaje.' });
  };

  return (
    <>
      <Label>CLAVE SECRETA</Label>
      <TermInput
        value={value}
        onChangeText={onChange}
        placeholder="Escribe la clave..."
        secureTextEntry={!visible}
      />
      <TermText style={{ color: strength.color, marginTop: 6 }}>
        ROBUSTEZ: {bar} {strength.label}
      </TermText>
      <TermText style={{ color: colors.dim, marginTop: 2 }}>
        HUELLA: {keyFingerprint(value)} · se borra en {PURGE_SECONDS}s sin uso
      </TermText>
      <Row>
        <TermButton title={visible ? 'OCULTAR' : 'MOSTRAR'} onPress={() => setVisible((v) => !v)} />
        {allowGenerate && <TermButton title="GENERAR CLAVE" onPress={handleGenerate} />}
      </Row>
    </>
  );
}