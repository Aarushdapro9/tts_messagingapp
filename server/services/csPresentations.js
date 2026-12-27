import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Presentation files are deliberately stored outside Git and must be provisioned
// on the server privately. The fixed list prevents arbitrary file access.
const names = [
  'Languages, translators and IDEs', 'Software and interrupts', 'Automated systems',
  'Output devices', 'Sensors', 'Input devices', 'Cyber security', 'Encryption',
  'Error detection', 'Cloud storage and virtual memory', 'Secondary storage',
  'Primary storage', 'Computer architecture', 'Digital currency', 'The Internet and the WWW',
  'Data transmission', 'Packet switching', 'Network hardware', 'Data storage and compression',
  'Text, sound and images', "Number systems: two's complement", 'Binary addition and shifts',
  'Denary, binary and hexadecimal',
];
export const csPresentations = names.map((title, index) => ({ id: String(index + 1).padStart(2, '0'), title }));
const localDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'private', 'cs-presentations');
export function csPresentationPath(id) {
  if (!csPresentations.some((item) => item.id === id)) return null;
  return path.join(process.env.CS_PRESENTATIONS_DIR || localDirectory, `${id}.pdf`);
}
