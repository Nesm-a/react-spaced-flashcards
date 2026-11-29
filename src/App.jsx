import { useEffect, useState } from 'react';
import { newCard, review, dueCards, stats } from './scheduler.js';
import { loadCards, saveCards } from './storage.js';

function AddCard({ onAdd }) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  function submit(e) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    onAdd(newCard(front.trim(), back.trim()));
    setFront('');
    setBack('');
  }
  return (
    <form onSubmit={submit} className="panel">
      <h2>New card</h2>
      <label>Front <input value={front} onChange={(e) => setFront(e.target.value)} /></label>
      <label>Back <input value={back} onChange={(e) => setBack(e.target.value)} /></label>
      <button type="submit">Add card</button>
    </form>
  );
}

function Study({ cards, onGrade }) {
  const [shown, setShown] = useState(false);
  const card = cards[0];
  if (!card) return <p className="panel">Nothing due. Come back later.</p>;
  return (
    <div className="panel study">
      <h2>Study ({cards.length} due)</h2>
      <p className="front">{card.front}</p>
      {shown ? (
        <>
          <p className="back">{card.back}</p>
          <div className="grades">
            {[['Forgot', 0], ['Hard', 3], ['Good', 4], ['Easy', 5]].map(([label, q]) => (
              <button key={label} onClick={() => { setShown(false); onGrade(card.id, q); }}>{label}</button>
            ))}
          </div>
        </>
      ) : (
        <button onClick={() => setShown(true)}>Show answer</button>
      )}
    </div>
  );
}

export default function App() {
  const [cards, setCards] = useState(loadCards);
  const [tab, setTab] = useState('study');
  useEffect(() => saveCards(cards), [cards]);

  const s = stats(cards);
  const due = dueCards(cards);

  function grade(id, q) {
    setCards((cs) => cs.map((c) => (c.id === id ? review(c, q) : c)));
  }

  return (
    <main>
      <h1>Spaced Flashcards</h1>
      <p className="muted">Practice project. Cards stay in your browser.</p>
      <p data-testid="stats">{s.total} cards, {s.due} due, {s.learned} learned</p>
      <nav>
        <button onClick={() => setTab('study')} aria-pressed={tab === 'study'}>Study</button>
        <button onClick={() => setTab('manage')} aria-pressed={tab === 'manage'}>Cards</button>
      </nav>
      {tab === 'study' ? (
        <Study cards={due} onGrade={grade} />
      ) : (
        <>
          <AddCard onAdd={(c) => setCards((cs) => [...cs, c])} />
          <ul className="list">
            {cards.map((c) => (
              <li key={c.id}>
                {c.front} / {c.back}
                <button aria-label={`Delete ${c.front}`} onClick={() => setCards((cs) => cs.filter((x) => x.id !== c.id))}>x</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
