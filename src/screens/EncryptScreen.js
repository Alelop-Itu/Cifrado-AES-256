import React, { useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { encrypt } from '../crypto/cipher';
import { addEntry } from '../storage/vault';
import KeyField from '../components/KeyField';
import { Label, Panel, Row, StatusLine, TermButton, TermInput, TermText } from '../components/ui';

export default function EncryptScreen() {
  const [plain, setPlain] = useState('');
  const [key, setKey] = useState('');
  const [result, setResult] = useState('');
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  const handleEncrypt = () => {
    setBusy(true);
    setStatus({ type: 'warn', text: 'PROCESANDO... derivando clave con PBKDF2' });
    // setTimeout deja que la pantalla muestre "PROCESANDO" antes del cálculo.
    setTimeout(() => {
      try {
        setResult(encrypt(plain, key));
        setPlain(''); // el texto plano no se queda en pantalla
        setStatus({ type: 'ok', text: 'MENSAJE CIFRADO CON AES-256 + HMAC-SHA256.' });
      } catch (e) {
        setStatus({ type: 'error', text: `ERROR: ${e.message}` });
      } finally {
        setBusy(false);
      }
    }, 50);
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(result);
    setStatus({ type: 'ok', text: 'Paquete copiado al portapapeles.' });
  };

  const handleSave = async () => {
    await addEntry(label.trim(), result);
    setLabel('');
    setStatus({ type: 'ok', text: 'Guardado en la bóveda (solo la versión cifrada).' });
  };

  const handlePurge = () => {
    setPlain('');
    setKey('');
    setResult('');
    setLabel('');
    setStatus({ type: 'warn', text: 'Memoria purgada.' });
  };

  return (
    <Panel>
      <Label>MENSAJE A PROTEGER</Label>
      <TermInput value={plain} onChangeText={setPlain} placeholder="Escribe información sensible..." multiline />
      <KeyField value={key} onChange={setKey} allowGenerate onInfo={setStatus} />
      <Row>
        <TermButton title={busy ? 'CIFRANDO...' : 'CIFRAR'} onPress={handleEncrypt} disabled={busy} />
        <TermButton title="PURGAR" onPress={handlePurge} variant="danger" />
      </Row>
      <StatusLine status={status} />

      {!!result && (
        <>
          <Label>PAQUETE CIFRADO</Label>
          <TermText selectable>{result}</TermText>
          <Row>
            <TermButton title="COPIAR" onPress={handleCopy} />
          </Row>
          <Label>GUARDAR EN BÓVEDA</Label>
          <TermInput value={label} onChangeText={setLabel} placeholder="Nombre (ej. claves banco)" />
          <Row>
            <TermButton title="GUARDAR" onPress={handleSave} />
          </Row>
        </>
      )}
    </Panel>
  );
}