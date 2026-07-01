import { customAlphabet } from 'nanoid';
import { prisma } from './prisma.js';

// Alfabeto sin caracteres ambiguos (sin 0/O, 1/I/L) para que los códigos sean
// fáciles de leer y de teclear a mano en la app.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const CODE_LENGTH = 6;

const generate = customAlphabet(ALPHABET, CODE_LENGTH);

/**
 * Genera un código corto único para un nadador (p.ej. "K7F3PQ") y lo usa
 * como identificador público en la URL/API en lugar de la licencia federativa.
 * Reintenta si hay colisión (extremadamente improbable con 6 caracteres).
 */
export const generateSwimmerCode = async (): Promise<string> => {
  for (let intentos = 0; intentos < 5; intentos += 1) {
    const codigo = generate();
    const existente = await prisma.nadador.findUnique({ where: { codigo } });
    if (!existente) return codigo;
  }
  throw new Error('No se pudo generar un código único para el nadador. Inténtalo de nuevo.');
};
