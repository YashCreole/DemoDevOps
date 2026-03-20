import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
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
  });

  it('renders the app title', () => {
    render(<App />);
    expect(screen.getByText('Todo Master')).toBeInTheDocument();
  });

  it('can add a new todo', () => {
    render(<App />);
    const input = screen.getByPlaceholderText('What needs to be done?');
    const addButton = screen.getByLabelText('Add todo');

    fireEvent.change(input, { target: { value: 'Buy milk' } });
    fireEvent.click(addButton);

    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  it('can toggle a todo completion status', () => {
    render(<App />);
    const input = screen.getByPlaceholderText('What needs to be done?');
    fireEvent.change(input, { target: { value: 'Buy milk' } });
    fireEvent.click(screen.getByLabelText('Add todo'));

    const todoItem = screen.getByText('Buy milk');
    const toggleButton = screen.getByLabelText('Mark as complete');

    fireEvent.click(toggleButton);
    expect(todoItem).toHaveClass('line-through');
    
    const undoButton = screen.getByLabelText('Mark as incomplete');
    fireEvent.click(undoButton);
    expect(todoItem).not.toHaveClass('line-through');
  });

  it('can delete a todo', async () => {
    render(<App />);
    const input = screen.getByPlaceholderText('What needs to be done?');
    fireEvent.change(input, { target: { value: 'Buy milk' } });
    fireEvent.click(screen.getByLabelText('Add todo'));

    expect(screen.getByText('Buy milk')).toBeInTheDocument();

    const deleteButton = screen.getByLabelText('Delete todo');
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.queryByText('Buy milk')).not.toBeInTheDocument();
    });
  });

  it('persists todos to localStorage', () => {
    const { unmount } = render(<App />);
    const input = screen.getByPlaceholderText('What needs to be done?');
    fireEvent.change(input, { target: { value: 'Persisted Task' } });
    fireEvent.click(screen.getByLabelText('Add todo'));

    unmount();

    render(<App />);
    expect(screen.getByText('Persisted Task')).toBeInTheDocument();
  });
});
