import React, { useEffect, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { decrypt } from '../crypto/cipher';
import KeyField from '../components/KeyField';
import { Label, Panel, Row, StatusLine, TermButton, TermInput, TermText } from '../components/ui';
import { colors } from '../theme';

// `incoming` llega desde la bóveda cuando el usuario elige un mensaje guardado.
export default function DecryptScreen({ incoming }) {
  const [pkg, setPkg] = useState('');
  const [key, setKey] = useState('');
  const [plain, setPlain] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (incoming) {
      setPkg(incoming);
      setStatus({ type: 'warn', text: 'Paquete cargado desde la bóveda. Ingresa la clave.' });
    }
  }, [incoming]);

  const handlePaste = async () => setPkg(await Clipboard.getStringAsync());

  const handleDecrypt = () => {
    setBusy(true);
    setPlain('');
    setStatus({ type: 'warn', text: 'PROCESANDO... verificando integridad' });
    setTimeout(() => {
      try {
        setPlain(decrypt(pkg, key));
        setStatus({ type: 'ok', text: 'INTEGRIDAD VERIFICADA. ACCESO CONCEDIDO.' });
      } catch (e) {
        setStatus({ type: 'error', text: `ACCESO DENEGADO: ${e.message}` });
      } finally {
        setBusy(false);
      }
    }, 50);
  };

  const handlePurge = () => {
    setPkg('');
    setKey('');
    setPlain('');
    setStatus({ type: 'warn', text: 'Memoria purgada.' });
  };

  return (
    <Panel>
      <Label>PAQUETE CIFRADO</Label>
      <TermInput value={pkg} onChangeText={setPkg} placeholder="FO1.xxxx..." multiline />
      <Row>
        <TermButton title="PEGAR" onPress={handlePaste} />
      </Row>
      <KeyField value={key} onChange={setKey} />
      <Row>
        <TermButton title={busy ? 'DESCIFRANDO...' : 'DESCIFRAR'} onPress={handleDecrypt} disabled={busy} />
        <TermButton title="PURGAR" onPress={handlePurge} variant="danger" />
      </Row>
      <StatusLine status={status} />

      {!!plain && (
        <>
          <Label>MENSAJE ORIGINAL</Label>
          <TermText selectable style={{ color: colors.green }}>{plain}</TermText>
        </>
      )}
    </Panel>
  );
}