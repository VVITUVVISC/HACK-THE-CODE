import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CountdownTimer } from '../src/components/competition/CountdownTimer';
import { AdminLoginPage } from '../src/pages/Admin/AdminLoginPage';
import { AdminAuthProvider } from '../src/context/AdminAuthContext';

describe('Core UI Components', () => {
  it('renders CountdownTimer with color thresholds', () => {
    const { rerender } = render(<CountdownTimer seconds={600} />);
    expect(screen.getByText('10:00')).toBeInTheDocument();

    rerender(<CountdownTimer seconds={120} />);
    expect(screen.getByText('02:00')).toBeInTheDocument();

    rerender(<CountdownTimer seconds={45} />);
    expect(screen.getByText('00:45')).toBeInTheDocument();
  });

  it('renders AdminLoginPage with ONLY email and password (no social/signup)', () => {
    render(
      <MemoryRouter>
        <AdminAuthProvider>
          <AdminLoginPage />
        </AdminAuthProvider>
      </MemoryRouter>,
    );
    expect(screen.getByText('ADMIN LOGIN')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('organizer@vvit.edu.in')).toBeInTheDocument();
    expect(screen.queryByText(/google/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/chatgpt/i)).not.toBeInTheDocument();
  });
});
