// A second, deliberately simple way to get the characters of a marked-up text: cut the tags, decode the entities.
import { decodeEntities } from '../src/markup.js';
export const strip = raw => decodeEntities(raw.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?[A-Za-z][^>]*>/g, ''));
