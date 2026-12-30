import React from 'react';
import { render, screen } from '@testing-library/react';
import SupportChat from './SupportChat';

describe('SupportChat free access', () => {
  beforeEach(() => {
    localStorage.clear();
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ suspended: true }),
    });
  });

  it('shows a neutral access message for disabled accounts without payment or receipt prompts', async () => {
    render(<SupportChat appId="psi-manager" userEmail="client@example.test" />);

    expect(await screen.findByText(/Psi Manager es gratuita y no requiere pagos ni comprobantes/i))
      .toBeInTheDocument();
    expect(screen.queryByLabelText(/adjuntar comprobante/i)).not.toBeInTheDocument();
  });
});
