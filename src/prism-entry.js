// Prism is bundled from the pinned npm package so the page no longer loads
// three files from cdnjs. The Dart grammar comes from the same package.
import Prism from 'prismjs';
import 'prismjs/components/prism-dart.js';

// Prism's own components look for a global; keep it available for them.
window.Prism = Prism;
