import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { listEntries, removeEntry } from '../storage/vault';
import { Label, Panel, Row, TermButton, TermText } from '../components/ui';
import { colors } from '../theme';

export default function VaultScreen({ onOpen }) {
  const [entries, setEntries] = useState([]);

  const load = useCallback(async () => setEntries(await listEntries()), []);
  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    await removeEntry(id);
    load();
  };

  return (
    <Panel>
      <Label>BÓVEDA LOCAL · {entries.length} REGISTRO(S)</Label>
      <TermText style={{ color: colors.dim }}>
        Solo se almacenan paquetes cifrados. Sin la clave, su contenido es ilegible.
      </TermText>
      {entries.length === 0 && <TermText style={{ marginTop: 12 }}>-- VACÍA --</TermText>}
      {entries.map((e) => (
        <View key={e.id} style={{ marginTop: 14, borderTopWidth: 1, borderColor: colors.faint, paddingTop: 8 }}>
          <TermText>■ {e.label}</TermText>
          <TermText style={{ color: colors.dim }}>{new Date(e.createdAt).toLocaleString()}</TermText>
          <TermText style={{ color: colors.dim }} numberOfLines={1}>{e.data}</TermText>
          <Row>
            <TermButton title="ABRIR" onPress={() => onOpen(e.data)} />
            <TermButton title="BORRAR" variant="danger" onPress={() => handleDelete(e.id)} />
          </Row>
        </View>
      ))}
    </Panel>
  );
}