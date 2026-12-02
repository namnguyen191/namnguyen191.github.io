import { renderToString } from 'react-dom/server';

import { Button } from './Button';

const LABEL = 'Save';

describe('Button', () => {
  it('renders without a browser, as on a server', () => {
    expect(renderToString(<Button>{LABEL}</Button>)).toBe(
      '<button type="button" class="meowllow-button meowllow-button--primary meowllow-button--md">Save</button>'
    );
  });
});
