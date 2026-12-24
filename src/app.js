// One script for every page, so a slow connection fetches it once.
import { tool } from './main.js';
import './site-words.js';
import { home } from './home.js';
import { product } from './product.js';
import { about } from './about.js';
import { made } from './made.js';
import { ready } from './ready.js';
var name = document.body.getAttribute('data-page');
ready({ play: tool, home: home, product: product, about: about, made: made }[name]);
