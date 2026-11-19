import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Home, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

interface Point {
  x: number;
  y: number;
}

const BOARD_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

const INITIAL_FOOD = { x: 15, y: 8 };

const directionMap: Record<string, Direction> = {
  ArrowUp: "UP",
  ArrowDown: "DOWN",
  ArrowLeft: "LEFT",
  ArrowRight: "RIGHT",
};

const isOpposite = (current: Direction, next: Direction): boolean => {
  return (
    (current === "UP" && next === "DOWN") ||
    (current === "DOWN" && next === "UP") ||
    (current === "LEFT" && next === "RIGHT") ||
    (current === "RIGHT" && next === "LEFT")
  );
};

const getRandomFood = (snake: Point[]): Point => {
  let food: Point;
  do {
    food = {
      x: Math.floor(Math.random() * BOARD_SIZE),
      y: Math.floor(Math.random() * BOARD_SIZE),
    };
  } while (snake.some((part) => part.x === food.x && part.y === food.y));

  return food;
};

export default function NotFound() {
  const navigate = useNavigate();

  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>(INITIAL_FOOD);
  const [, setDirection] = useState<Direction>("RIGHT");

  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const directionRef = useRef<Direction>("RIGHT");
  const gameOverRef = useRef(false);

  const changeDirection = useCallback((nextDirection: Direction) => {
    if (gameOverRef.current) return;
    const currentDirection = directionRef.current;
    if (isOpposite(currentDirection, nextDirection)) {
      return;
    }
    directionRef.current = nextDirection;
    setDirection(nextDirection);
  }, []);

  const resetGame = () => {
    const initialSnake = [...INITIAL_SNAKE];
    setSnake(initialSnake);
    setFood(INITIAL_FOOD);
    setScore(0);
    setGameOver(false);
    gameOverRef.current = false;
    directionRef.current = "RIGHT";
    setDirection("RIGHT");
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const nextDirection = directionMap[event.key];
      if (!nextDirection) return;

      event.preventDefault();
      changeDirection(nextDirection);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [changeDirection]);

  useEffect(() => {
    if (gameOver) return;

    const interval = window.setInterval(() => {
      setSnake((currentSnake) => {
        if (gameOverRef.current) {
          return currentSnake;
        }

        const head = currentSnake[0];
        const currentDirection = directionRef.current;
        const newHead = { ...head };

        switch (currentDirection) {
          case "UP":
            newHead.y -= 1;
            break;
          case "DOWN":
            newHead.y += 1;
            break;
          case "LEFT":
            newHead.x -= 1;
            break;
          case "RIGHT":
            newHead.x += 1;
            break;
        }

        // Wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= BOARD_SIZE ||
          newHead.y < 0 ||
          newHead.y >= BOARD_SIZE
        ) {
          gameOverRef.current = true;
          setGameOver(true);
          return currentSnake;
        }

        // Self collision
        if (currentSnake.some((part) => part.x === newHead.x && part.y === newHead.y)) {
          gameOverRef.current = true;
          setGameOver(true);
          return currentSnake;
        }

        const ateFood = newHead.x === food.x && newHead.y === food.y;
        const nextSnake = [newHead, ...currentSnake];

        if (ateFood) {
          setScore((prev) => prev + 1);
          setFood(getRandomFood(nextSnake));
          return nextSnake;
        }

        nextSnake.pop();
        return nextSnake;
      });
    }, 120);

    return () => {
      window.clearInterval(interval);
    };
  }, [food, gameOver]);

  return (
    <main className="min-h-screen overflow-hidden bg-zinc-950 text-zinc-100 antialiased selection:bg-zinc-800 selection:text-zinc-100">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/2 -top-40 h-96 w-96 -translate-x-1/2 rounded-full bg-zinc-800/20 blur-[130px]" />
        <div className="absolute -right-20 -bottom-40 h-96 w-96 rounded-full bg-zinc-700/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl flex-col px-4 py-8 sm:px-6">
        {/* Home link */}
        <div className="flex items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            className="gap-2 border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 shadow-sm"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
            <Home size={14} className="text-zinc-400 ml-0.5" />
          </Button>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 flex-col items-center justify-center py-6">
          <div className="mb-4 text-center space-y-2">
            <h1 className="text-7xl font-black tracking-tight text-zinc-100 sm:text-8xl">
              <span className="bg-gradient-to-r from-zinc-200 via-zinc-400 to-zinc-600 bg-clip-text text-transparent">
                404
              </span>
            </h1>

            <h2 className="text-xl font-semibold text-zinc-200 sm:text-2xl">
              Page Not Found
            </h2>

            <p className="mx-auto max-w-md text-xs leading-relaxed text-zinc-400">
              While you are here, navigate the snake back home using the arrow keys or controls.
            </p>
          </div>

          {/* Game Card */}
          <div className="w-full max-w-md space-y-3">
            {/* Score bar */}
            <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 backdrop-blur">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  Game
                </p>
                <p className="text-xs font-semibold text-zinc-200">
                  Snake.exe
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  Score
                </p>
                <Badge variant="outline" className="border-zinc-700 bg-zinc-800 px-2 font-mono text-xs font-bold text-zinc-100">
                  {score.toString().padStart(2, "0")}
                </Badge>
              </div>
            </div>

            {/* Board */}
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/90 p-2 shadow-2xl backdrop-blur sm:p-3">
              <div
                className="relative grid h-full w-full overflow-hidden rounded-xl bg-zinc-950 border border-zinc-900"
                style={{
                  gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
                  gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)`,
                }}
              >
                {/* Grid cells */}
                {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, index) => (
                  <div
                    key={index}
                    className="border-[0.5px] border-zinc-900/40"
                  />
                ))}

                {/* Food */}
                <div
                  className="absolute flex items-center justify-center"
                  style={{
                    width: `${100 / BOARD_SIZE}%`,
                    height: `${100 / BOARD_SIZE}%`,
                    left: `${(food.x * 100) / BOARD_SIZE}%`,
                    top: `${(food.y * 100) / BOARD_SIZE}%`,
                  }}
                >
                  <div className="h-[60%] w-[60%] animate-pulse rounded-full bg-zinc-100 shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
                </div>

                {/* Snake */}
                {snake.map((part, index) => (
                  <div
                    key={`${part.x}-${part.y}-${index}`}
                    className="absolute flex items-center justify-center"
                    style={{
                      width: `${100 / BOARD_SIZE}%`,
                      height: `${100 / BOARD_SIZE}%`,
                      left: `${(part.x * 100) / BOARD_SIZE}%`,
                      top: `${(part.y * 100) / BOARD_SIZE}%`,
                    }}
                  >
                    <div
                      className={[
                        "h-[75%] w-[75%] rounded-[4px] transition-all duration-75",
                        index === 0
                          ? "bg-zinc-100 shadow-[0_0_10px_rgba(255,255,255,0.6)]"
                          : "bg-zinc-400",
                      ].join(" ")}
                    />
                  </div>
                ))}

                {/* Game over overlay */}
                {gameOver && (
                  <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
                    <div className="text-center space-y-2">
                      <p className="text-xl font-bold text-zinc-100">
                        Game Over
                      </p>
                      <p className="text-xs text-zinc-400">
                        You scored {score}
                      </p>
                      <Button
                        size="sm"
                        onClick={resetGame}
                        className="gap-1.5 shadow-sm mt-2"
                      >
                        <RotateCcw size={14} />
                        <span>Play Again</span>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col items-center gap-1.5 pt-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => changeDirection("UP")}
                className="h-9 w-9 border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                aria-label="Move up"
              >
                <ArrowUp size={16} />
              </Button>

              <div className="flex gap-1.5">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => changeDirection("LEFT")}
                  className="h-9 w-9 border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                  aria-label="Move left"
                >
                  <ArrowLeft size={16} />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => changeDirection("DOWN")}
                  className="h-9 w-9 border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                  aria-label="Move down"
                >
                  <ArrowDown size={16} />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => changeDirection("RIGHT")}
                  className="h-9 w-9 border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                  aria-label="Move right"
                >
                  <ArrowRight size={16} />
                </Button>
              </div>

              <p className="text-center text-[10px] text-zinc-500 font-mono pt-1">
                Use ↑ ↓ ← → on desktop
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
