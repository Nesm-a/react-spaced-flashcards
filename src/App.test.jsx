import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

async function addCard(user, front, back) {
  await user.click(screen.getByRole('button', { name: 'Cards' }));
  await user.type(screen.getByLabelText('Front'), front);
  await user.type(screen.getByLabelText('Back'), back);
  await user.click(screen.getByRole('button', { name: 'Add card' }));
}

describe('App', () => {
  it('starts empty', () => {
    render(<App />);
    expect(screen.getByTestId('stats')).toHaveTextContent('0 cards, 0 due');
    expect(screen.getByText(/Nothing due/)).toBeInTheDocument();
  });

  it('adds a card, studies it and schedules it for later', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addCard(user, 'hola', 'hello');
    expect(screen.getByTestId('stats')).toHaveTextContent('1 cards, 1 due');
    await user.click(screen.getByRole('button', { name: 'Study' }));
    expect(screen.getByText('hola')).toBeInTheDocument();
    expect(screen.queryByText('hello')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show answer' }));
    expect(screen.getByText('hello')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Good' }));
    expect(screen.getByTestId('stats')).toHaveTextContent('1 cards, 0 due');
    expect(screen.getByText(/Nothing due/)).toBeInTheDocument();
  });

  it('ignores blank cards and can delete', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Cards' }));
    await user.click(screen.getByRole('button', { name: 'Add card' }));
    expect(screen.getByTestId('stats')).toHaveTextContent('0 cards');
    await addCard(user, 'a', 'b');
    await user.click(screen.getByLabelText('Delete a'));
    expect(screen.getByTestId('stats')).toHaveTextContent('0 cards');
  });
});
