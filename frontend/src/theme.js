import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const color = value => ({ value });

const config = defineConfig({
  globalCss: {
    html: { colorPalette: 'brand' },
    body: { minHeight: '100vh' },
  },
  theme: {
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: color('#1a202c'),
          subtle: color('#1f2634'),
          muted: color('#2d3748'),
          panel: color('#232b3a'),
        },
        fg: {
          DEFAULT: color('#f7fafc'),
          muted: color('#b4bfce'),
          subtle: color('#8d9aae'),
        },
        border: {
          DEFAULT: color('#3a4558'),
          emphasized: color('#4f5d75'),
        },
        brand: {
          solid: color('#90cdf4'),
          contrast: color('#1a202c'),
          fg: color('#90cdf4'),
          subtle: color('#25374a'),
          muted: color('#2c4560'),
          emphasized: color('#3a5b7d'),
          focusRing: color('#90cdf4'),
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
