import { BAR_COUNT } from '../hooks/useSongFinder.js';

const MIN_HEIGHT = 13;
const MAX_HEIGHT = 50;
const IDLE_LEVELS = [0.5, 0.1, 0.75, 0.35, 0.4];

export default function RecordButton({ status, levels, onClick }) {
  const listening = status === 'listening';
  const heights = levels ?? IDLE_LEVELS;

  return (
    <button
      type="button"
      className={`record-button ${status}`}
      aria-label={listening ? 'Parar e procurar a música' : 'Começar a cantarolar'}
      disabled={status === 'starting' || status === 'searching'}
      onClick={onClick}
    >
      <span className="wave">
        {Array.from({ length: BAR_COUNT }, (_, index) => (
          <span
            key={index}
            className="box"
            style={{ height: MIN_HEIGHT + heights[index] * (MAX_HEIGHT - MIN_HEIGHT) }}
          />
        ))}
      </span>
    </button>
  );
}
