import React, { useEffect, useState, useCallback } from 'react';
import { RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import type { Language } from '../../types';

interface MiniGameProps {
  language: Language;
}

const GRID_SIZE = 12;
type Point = { x: number; y: number };

function randomFood(snake: Point[]): Point {
  while (true) {
    const p = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
  }
}

export const SnakeMiniGame: React.FC<MiniGameProps> = ({ language }) => {
  const isRw = language === 'rw';
  const [snake, setSnake] = useState<Point[]>([
    { x: 5, y: 6 },
    { x: 4, y: 6 },
  ]);
  const [dir, setDir] = useState<Point>({ x: 1, y: 0 });
  const [food, setFood] = useState<Point>({ x: 8, y: 6 });
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const reset = () => {
    const start = [
      { x: 5, y: 6 },
      { x: 4, y: 6 },
    ];
    setSnake(start);
    setDir({ x: 1, y: 0 });
    setFood({ x: 8, y: 6 });
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  const changeDir = useCallback((next: Point) => {
    setDir((prev) => {
      if (prev.x === -next.x && prev.y === -next.y) return prev;
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!running) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        changeDir({ x: 0, y: -1 });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        changeDir({ x: 0, y: 1 });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        changeDir({ x: -1, y: 0 });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        changeDir({ x: 1, y: 0 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, changeDir]);

  useEffect(() => {
    if (!running || gameOver) return;
    const timer = window.setInterval(() => {
      setSnake((prev) => {
        const head = { x: prev[0].x + dir.x, y: prev[0].y + dir.y };
        if (
          head.x < 0 ||
          head.x >= GRID_SIZE ||
          head.y < 0 ||
          head.y >= GRID_SIZE ||
          prev.some((s) => s.x === head.x && s.y === head.y)
        ) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }
        const nextSnake = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => s + 10);
          setFood(randomFood(nextSnake));
          return nextSnake;
        }
        nextSnake.pop();
        return nextSnake;
      });
    }, 200);
    return () => window.clearInterval(timer);
  }, [running, gameOver, dir, food]);

  return (
    <div className="rounded-2xl border border-blue-900/50 bg-[#040914] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-white">Snake Game</p>
          <p className="font-mono text-xs text-sky-300 tabular-nums">
            {isRw ? 'Amanota' : 'Score'}: {score}
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{running ? (isRw ? 'Tangira' : 'Restart') : (isRw ? 'Kina' : 'Play')}</span>
        </button>
      </div>

      <div className="mx-auto grid aspect-square max-w-[260px] grid-cols-12 gap-0.5 rounded-xl border border-blue-900/60 bg-[#02050B] p-1">
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isHead = snake[0]?.x === x && snake[0]?.y === y;
          const isBody = snake.slice(1).some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div
              key={i}
              className={`rounded-[3px] ${
                isHead
                  ? 'bg-sky-400'
                  : isBody
                  ? 'bg-blue-600'
                  : isFood
                  ? 'bg-amber-400'
                  : 'bg-[#081226]'
              }`}
            />
          );
        })}
      </div>

      {gameOver && (
        <p className="mt-2 text-center text-xs font-semibold text-amber-300">
          {isRw
            ? `Umukino urarangiye! Wagize amanota ${score}.`
            : `Game over! Final score: ${score}.`}
        </p>
      )}

      {/* Thumb D-pad for phones */}
      <div className="mx-auto mt-3 grid w-40 grid-cols-3 gap-1.5">
        <div />
        <button
          type="button"
          onClick={() => changeDir({ x: 0, y: -1 })}
          aria-label="Up"
          className="flex h-11 items-center justify-center rounded-xl bg-[#0B1730] text-blue-100 active:bg-blue-600"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <div />
        <button
          type="button"
          onClick={() => changeDir({ x: -1, y: 0 })}
          aria-label="Left"
          className="flex h-11 items-center justify-center rounded-xl bg-[#0B1730] text-blue-100 active:bg-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => changeDir({ x: 0, y: 1 })}
          aria-label="Down"
          className="flex h-11 items-center justify-center rounded-xl bg-[#0B1730] text-blue-100 active:bg-blue-600"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => changeDir({ x: 1, y: 0 })}
          aria-label="Right"
          className="flex h-11 items-center justify-center rounded-xl bg-[#0B1730] text-blue-100 active:bg-blue-600"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function findWinner(board: Array<'X' | 'O' | null>): 'X' | 'O' | 'draw' | null {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'draw' : null;
}

export const TicTacToeMiniGame: React.FC<MiniGameProps> = ({ language }) => {
  const isRw = language === 'rw';
  const [board, setBoard] = useState<Array<'X' | 'O' | null>>(Array(9).fill(null));
  const winner = findWinner(board);

  const handleMove = (idx: number) => {
    if (board[idx] || winner) return;
    const next = [...board];
    next[idx] = 'X';
    const afterPlayer = findWinner(next);
    if (!afterPlayer) {
      // Smart simple AI: win if possible, block, take center, else first open
      const empty = next.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
      let aiMove = empty.includes(4) ? 4 : empty[0];
      for (const line of WIN_LINES) {
        const vals = line.map((i) => next[i]);
        if (vals.filter((v) => v === 'O').length === 2 && vals.includes(null)) {
          aiMove = line[vals.indexOf(null)];
          break;
        }
      }
      if (next[aiMove] !== null || empty.indexOf(aiMove) === -1) aiMove = empty[0];
      for (const line of WIN_LINES) {
        const vals = line.map((i) => next[i]);
        if (vals.filter((v) => v === 'X').length === 2 && vals.includes(null)) {
          // block player if AI didn't win immediately
          if (!WIN_LINES.some((wl) => {
            const wv = wl.map((i) => next[i]);
            return wv.filter((v) => v === 'O').length === 2 && wv.includes(null);
          })) {
            aiMove = line[vals.indexOf(null)];
          }
          break;
        }
      }
      if (aiMove !== undefined) next[aiMove] = 'O';
    }
    setBoard(next);
  };

  return (
    <div className="rounded-2xl border border-blue-900/50 bg-[#040914] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-white">Tic Tac Toe (Dieudonne vs AI)</p>
          <p className="text-xs text-sky-300">
            {winner === 'X'
              ? isRw
                ? 'Watsinze, Dieudonne!'
                : 'You won, Dieudonne!'
              : winner === 'O'
              ? isRw
                ? 'AI yatsinze — ongera ugerageze!'
                : 'AI won — try again!'
              : winner === 'draw'
              ? isRw
                ? 'Mwanganyije!'
                : 'It is a draw!'
              : isRw
              ? 'Ni igihe cyawe (X)'
              : 'Your turn (X)'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBoard(Array(9).fill(null))}
          className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{isRw ? 'Ongera' : 'Reset'}</span>
        </button>
      </div>

      <div className="mx-auto grid max-w-[240px] grid-cols-3 gap-2">
        {board.map((val, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleMove(idx)}
            className="flex aspect-square items-center justify-center rounded-xl border border-blue-900/60 bg-[#081226] font-display text-2xl font-bold text-white transition-colors hover:border-blue-500"
          >
            <span className={val === 'X' ? 'text-sky-400' : 'text-amber-300'}>
              {val || ''}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
