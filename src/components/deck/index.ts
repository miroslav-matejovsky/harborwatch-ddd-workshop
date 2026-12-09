/** Components every deck MDX file receives without importing them. */
import Slide from './Slide.astro';
import Notes from './Notes.astro';
import Reveal from './Reveal.astro';
import Columns from './Columns.astro';
import Big from './Big.astro';
import Ask from './Ask.astro';

export const deckComponents = { Slide, Notes, Reveal, Columns, Big, Ask };
