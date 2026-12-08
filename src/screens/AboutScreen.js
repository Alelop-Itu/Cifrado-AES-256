// Explica el protocolo de seguridad de la app (tríada C·I·A y gestión de claves).
import React from 'react';
import { Label, Panel, TermText } from '../components/ui';
import { colors } from '../theme';

const SECTIONS = [
  {
    title: 'CONFIDENCIALIDAD',
    text: 'Cada mensaje se cifra con AES-256 en modo CBC y un vector de inicialización (IV) aleatorio. Sin la clave, el contenido es ilegible.',
  },
  {
    title: 'INTEGRIDAD',
    text: 'Cada paquete lleva una firma HMAC-SHA256. Si se modifica un solo carácter o la clave es incorrecta, el acceso se deniega antes de descifrar.',
  },
  {
    title: 'DISPONIBILIDAD',
    text: 'La app funciona sin internet. La bóveda guarda los mensajes cifrados en el dispositivo para consultarlos cuando se necesiten.',
  },
  {
    title: 'GESTIÓN DE CLAVES',
    text: 'La clave nunca se guarda. Se derivan dos claves internas con PBKDF2-SHA256 y una sal aleatoria. La clave se borra sola tras 90 segundos sin uso.',
  },
];

export default function AboutScreen() {
  return (
    <Panel>
      {SECTIONS.map((s) => (
        <React.Fragment key={s.title}>
          <Label>{s.title}</Label>
          <TermText style={{ color: colors.green, lineHeight: 20 }}>{s.text}</TermText>
        </React.Fragment>
      ))}
      <Label>FORMATO DEL PAQUETE</Label>
      <TermText style={{ color: colors.dim }}>FO1.sal.iv.cifrado.hmac</TermText>
    </Panel>
  );
}