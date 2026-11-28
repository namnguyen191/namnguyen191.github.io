import { renderToString } from 'react-dom/server';

import { Button } from './Button';

const LABEL = 'Save';

describe('Button', () => {
  it('renders without a browser, as on a server', () => {
    expect(renderToString(<Button>{LABEL}</Button>)).toBe(
      '<button type="button" class="namui-button namui-button--primary namui-button--md">Save</button>'
    );
  });
});
