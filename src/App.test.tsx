import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';

// @ts-expect-error - fetch is global in modern environments but may not be typed here
global.fetch = vi.fn();
import App from './App';

// Mock crypto.randomUUID for consistent IDs in tests if needed, 
// though we usually test by text content.
let uuidCounter = 0;
if (!global.crypto.randomUUID) {
  global.crypto.randomUUID = (() => `test-uuid-${uuidCounter++}`) as unknown as typeof crypto.randomUUID;
}

describe('Todo App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetch).mockReset();
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([]),
    } as Response);
  });

  const waitForLoading = async () => {
    await waitFor(() => {
      expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
    });
  };

  it('renders the app title', async () => {
    render(<App />);
    await waitForLoading();
    expect(screen.getByText('Todo Master')).toBeInTheDocument();
  });

  it('can add a new todo', async () => {
    render(<App />);
    await waitForLoading();

    const input = screen.getByPlaceholderText('What needs to be done?');
    const addButton = screen.getByLabelText('Add todo');

    const newTodo = { id: '3', text: 'Buy milk', completed: false, createdAt: Date.now() };
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(newTodo),
    } as Response);

    fireEvent.change(input, { target: { value: 'Buy milk' } });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument();
    });
    expect(input).toHaveValue('');
  });

  it('can toggle a todo completion status', async () => {
    const initialTodo = { id: '1', text: 'Buy milk', completed: false, createdAt: Date.now() };
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([initialTodo]),
    } as Response);

    render(<App />);
    await waitForLoading();

    const todoItem = screen.getByText('Buy milk');
    const toggleButton = screen.getByLabelText('Mark as complete');

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ ...initialTodo, completed: true }),
    } as Response);

    fireEvent.click(toggleButton);
    await waitFor(() => {
      expect(todoItem).toHaveClass('line-through');
    });
    
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ ...initialTodo, completed: false }),
    } as Response);

    const undoButton = screen.getByLabelText('Mark as incomplete');
    fireEvent.click(undoButton);
    await waitFor(() => {
      expect(todoItem).not.toHaveClass('line-through');
    });
  });

  it('can delete a todo', async () => {
    const initialTodo = { id: '1', text: 'Buy milk', completed: false, createdAt: Date.now() };
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([initialTodo]),
    } as Response);

    render(<App />);
    await waitForLoading();

    expect(screen.getByText('Buy milk')).toBeInTheDocument();

    const deleteButton = screen.getByLabelText('Delete todo');
    
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
    } as Response);

    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.queryByText('Buy milk')).not.toBeInTheDocument();
    });
  });

  it('no longer uses localStorage for initial state', async () => {
    // This test logic changes because we now use API
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{ id: '1', text: 'Persisted Task', completed: false }]),
    } as Response);

    render(<App />);
    await waitForLoading();
    expect(screen.getByText('Persisted Task')).toBeInTheDocument();
  });
});
