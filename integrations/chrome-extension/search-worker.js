import { findBestSets } from './lib/imd/search.js';

self.onmessage = (e) => self.postMessage(findBestSets(e.data));
