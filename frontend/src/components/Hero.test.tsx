import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Hero from './Hero';

describe('Hero', () => {
  it('renders the heading, input, and button', () => {
    render(<Hero onShorten={vi.fn()} />);
    expect(screen.getByText('Simplify your URL')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter your orginal url/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /shorten url/i })).toBeInTheDocument();
  });

  it('shows a validation error for empty input', async () => {
    const onShorten = vi.fn();
    render(<Hero onShorten={onShorten} />);
    fireEvent.click(screen.getByRole('button', { name: /shorten url/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/please enter a url/i);
    expect(onShorten).not.toHaveBeenCalled();
  });

  it('shows a validation error for a malformed URL', async () => {
    const onShorten = vi.fn();
    render(<Hero onShorten={onShorten} />);
    fireEvent.change(screen.getByPlaceholderText(/enter your orginal url/i), {
      target: { value: 'not-a-url' },
    });
    fireEvent.click(screen.getByRole('button', { name: /shorten url/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/valid url/i);
    expect(onShorten).not.toHaveBeenCalled();
  });

  it('calls onShorten with a valid URL and clears the input', async () => {
    const onShorten = vi.fn().mockResolvedValue(undefined);
    render(<Hero onShorten={onShorten} />);
    const input = screen.getByPlaceholderText(/enter your orginal url/i) as HTMLInputElement;

    fireEvent.change(input, { target: { value: 'https://example.com/page' } });
    fireEvent.click(screen.getByRole('button', { name: /shorten url/i }));

    await waitFor(() => expect(onShorten).toHaveBeenCalledWith('https://example.com/page'));
    await waitFor(() => expect(input.value).toBe(''));
  });

  it('surfaces an error message when onShorten rejects', async () => {
    const onShorten = vi.fn().mockRejectedValue(new Error('Server exploded'));
    render(<Hero onShorten={onShorten} />);

    fireEvent.change(screen.getByPlaceholderText(/enter your orginal url/i), {
      target: { value: 'https://example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /shorten url/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Server exploded');
  });
});
