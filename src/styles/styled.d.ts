import 'styled-components';
import type { AppTheme } from './theme';

// Daje automatsko dovršavanje za props.theme u svim styled komponentama.
declare module 'styled-components' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends AppTheme {}
}
