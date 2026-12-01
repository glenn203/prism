import type { Preview } from '@storybook/web-components';
import { setCustomElementsManifest } from '@storybook/web-components';
import customElements from '../custom-elements.json' with { type: 'json' };
import './dev-mode.js';
import '../src/tokens/tokens.css';
import '../src/theme/theme.css';
import '../src/theme/polish.css';
import './preview.css';
import '../src/define.js';

setCustomElementsManifest(customElements);

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme (sets data-prism-theme on the preview root)',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'auto', title: 'Auto (system)' },
        ],
      },
    },
    polish: {
      description:
        'Motion polish (opt-in layer). Sets data-prism-polish on the preview root.',
      toolbar: {
        title: 'Polish',
        icon: 'sparkles',
        dynamicTitle: true,
        items: [
          { value: 'off', title: 'Motion: off' },
          { value: 'motion', title: 'Motion: on' },
        ],
      },
    },
  },
  initialGlobals: { theme: 'light', polish: 'off' },
  decorators: [
    (story, context) => {
      document.documentElement.dataset['prismTheme'] = String(
        context.globals['theme'] ?? 'light',
      );
      const polish = String(context.globals['polish'] ?? 'off');
      if (polish === 'off')
        delete document.documentElement.dataset['prismPolish'];
      else document.documentElement.dataset['prismPolish'] = polish;
      return story();
    },
  ],
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    controls: { expanded: true },
    layout: 'padded',
    options: {
      storySort: {
        order: [
          'Introduction',
          'Foundations',
          'Actions',
          'Forms',
          'Feedback',
          'Data display',
        ],
      },
    },
  },
};

export default preview;
