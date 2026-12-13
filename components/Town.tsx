import { useEffect, useRef, useState } from 'react';
import { destinations, places, mysteries, type Place, type Adventure } from '../lib/adventure';

type Point = { x: number; y: number };
const center = { x: 50, y: 57 };
const junctions: Record<Place, Point> = {
  garden: { x: 63, y: 43 },
  shop: { x: 47, y: 40 },
  fair: { x: 38, y: 61 },
  river: { x: 63, y: 55 },
  school: { x: 38, y: 44 },
};
const distance = (a: Point, b: Point) => Math.hypot((a.x - b.x) * 1.6, a.y - b.y);
const pointStyle = ({ x, y }: Point) => ({ left: x + '%', top: y + '%' });
function approach(at: Place): Point {
  const place = places[at],
    joint = junctions[at];
  if (at === 'shop') return { x: 41, y: 45 };
  return { x: place.x * 0.55 + joint.x * 0.45, y: place.y * 0.55 + joint.y * 0.45 };
}
export function Sprite({ id }: { id: number }) {
  return <span aria-hidden className={'nt-sprite nt-sprite-' + id} />;
}

type Props = {
  tests?: string[];
  signs: string[];
  tried?: number[];
  onTest: (i: number) => void;
  game: Adventure;
  goal?: Place;
  paused: boolean;
  onArrive: (p: Place) => void;
  go?: { at: Place };
  badge: string;
  sound: boolean;
  nickname?: string;
};
export function chirp(high = false) {
  if (!window.AudioContext) return;
  const ctx = new AudioContext();
  [440, high ? 880 : 659].forEach((f, i) => {
    const tone = ctx.createOscillator(),
      volume = ctx.createGain(),
      start = ctx.currentTime + i * 0.09;
    tone.frequency.value = f;
    volume.gain.setValueAtTime(0.06, start);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
    tone.connect(volume).connect(ctx.destination);
    tone.start(start);
    tone.stop(start + 0.3);
  });
  window.setTimeout(() => void ctx.close(), 600);
}

// Project taps onto the nearest walkable lane. The plaza joins all five lanes.
function project(point: Point) {
  let closest = center,
    lane: Place | undefined;
  let best = Infinity;
  const plaza = { x: Math.max(37, Math.min(62, point.x)), y: Math.max(43, Math.min(60, point.y)) };
  for (const name of destinations) {
    const start = junctions[name],
      end = places[name];
    const dx = end.x - start.x,
      dy = end.y - start.y;
    const t = Math.min(
      1,
      Math.max(0, ((point.x - start.x) * dx * 2.56 + (point.y - start.y) * dy) / (dx * dx * 2.56 + dy * dy)),
    );
    const q = { x: start.x + t * dx, y: start.y + t * dy };
    if (distance(point, q) < best) {
      closest = q;
      best = distance(point, q);
      lane = name;
    }
  }
  return distance(point, plaza) <= best ? { point: plaza, lane: undefined } : { point: closest, lane };
}

export default function Town({
  goal,
  game,
  paused,
  onArrive,
  go,
  badge,
  sound,
  tests,
  tried,
  signs,
  onTest,
  nickname,
}: Props) {
  const [pos, setPos] = useState(() => (game.turn && goal ? approach(goal) : center));
  const [view, setView] = useState({ w: 0, h: 0 });
  const [path, setPath] = useState<Point[]>([]);
  const [left, setLeft] = useState(false);
  const [near, setNear] = useState<Place>();
  const target = useRef<Place | undefined>(undefined);
  const pending = useRef<number | undefined>(undefined);
  const [scene, setScene] = useState<number>();
  const area = useRef<HTMLDivElement>(null);
  const move = useRef<(p: Point, at?: Place) => void>(() => {});
  const book = game.book;
  const ratio = 1586 / 992;
  const width = Math.max(view.w, view.h * ratio, 860);
  const height = width / ratio;
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));
  const station = tests && goal ? approach(goal) : undefined;
  const focus = station && scene == null && distance(pos, station) < 19 ? station : pos;
  const x = clamp((focus.x * width) / 100 - view.w * 0.5, width - view.w);
  const y = clamp((focus.y * height) / 100 - view.h * (tests && view.h < 600 ? 0.46 : 0.55), height - view.h);
  function walk(p: Point, at?: Place, trial?: number) {
    setScene(undefined);
    const from = project(pos),
      to = project(p);
    const route: Point[] = [];
    if (from.lane !== to.lane) {
      if (from.lane) route.push(junctions[from.lane]);
      if (to.lane) route.push(junctions[to.lane]);
    }
    route.push(at ? approach(at) : to.point);
    target.current = at;
    pending.current = trial;
    setPath(route);
  }
  useEffect(() => {
    move.current = walk;
  });
  useEffect(() => {
    if (go) move.current(places[go.at], go.at);
  }, [go]);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setView({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (paused) return;
    const keys: Record<string, number[]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
      a: [-1, 0],
      d: [1, 0],
      s: [0, 1],
      w: [0, -1],
    };
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const dir = keys[e.key];
      if (dir) {
        e.preventDefault();
        move.current({ x: pos.x + dir[0] * 3, y: pos.y + dir[1] * 5 });
      }
      if (e.key === ' ' && near && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        onArrive(near);
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [pos, near, paused, onArrive]);
  useEffect(() => {
    if (paused || !path.length) return;
    const end = path[0],
      length = distance(pos, end);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const offset = pos;
    let frame: number;
    if (end.x !== pos.x) setLeft(end.x < pos.x);
    function tick(time: number) {
      const fraction = reduced || !length ? 1 : Math.min(1, (time - start) / (length * 26));
      setPos({ x: offset.x + (end.x - offset.x) * fraction, y: offset.y + (end.y - offset.y) * fraction });
      if (fraction < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      setPath(path.slice(1));
      if (path.length === 1) {
        const at = target.current;
        setNear(at ?? destinations.find((k) => distance(places[k], end) < 10));
        if (pending.current != null) {
          const i = pending.current;
          pending.current = undefined;
          if ([2, 6, 7, 9, 10, 13].includes(book.length)) setScene(i);
          else {
            if (goal) setPos(approach(goal));
            onTest(i);
          }
        } else if (at) {
          if (sound) chirp();
          onArrive(at);
        }
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // A segment keeps its starting point until interrupted by another tap or pause.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, paused]);
  const evaluation = useRef(onTest);
  useEffect(() => {
    evaluation.current = onTest;
  });
  useEffect(() => {
    if (paused || scene == null || !tests) return;
    const timer = window.setTimeout(
      () => {
        evaluation.current(scene);
        if (goal) setPos(approach(goal));
        setScene(undefined);
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 350 : 1750,
    );
    return () => clearTimeout(timer);
  }, [scene, paused, !!tests, book.length, goal]);
  const lane = goal && junctions[goal];
  const storm = book.length >= 2 && book.length <= 4;
  const following = book.length >= 9;
  const lost = (book.length === 9 && scene === 1) || (book.length === 13 && scene === 0);
  const sign = book[6]?.choice ? '🗺️' : '➡️';
  return (
    <div className="nt-land" ref={area} aria-label="Nossa Terra">
      <div
        className="nt-plane"
        style={view.w ? { width, height, transform: 'translate3d(' + -x + 'px,' + -y + 'px,0)' } : {}}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const p = {
            x: ((e.clientX - box.left) / box.width) * 100,
            y: ((e.clientY - box.top) / box.height) * 100,
          };
          const at = destinations.find((k) => distance(places[k], p) < 10);
          walk(at ? places[at] : p, at);
        }}
      >
        {storm && <div className="nt-storm" />}
        <div className="nt-water" />
        {Array.from({ length: 12 }, (_, i) => (
          <i
            className="nt-mote"
            key={i}
            style={{
              top: ((i * 19) % 80) + 12 + '%',
              left: ((i * 37) % 90) + 4 + '%',
              animationDelay: -i * 0.72 + 's',
            }}
          />
        ))}
        {goal && lane && (
          <svg className="nt-route" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden>
            <path
              d={
                'M80 55 L' + lane.x * 1.6 + ' ' + lane.y + ' L' + places[goal].x * 1.6 + ' ' + places[goal].y
              }
            />
          </svg>
        )}
        {book[0] && (
          <span
            className="nt-mark"
            style={pointStyle({
              ...places[mysteries[game.theme][0]],
              x: places[mysteries[game.theme][0]].x + 6,
            })}
          >
            {mysteries[game.theme][8]}
          </span>
        )}
        {book[7] && scene == null && (
          <span
            className="nt-mark"
            style={pointStyle(
              book[7].choice && !book[10] ? junctions[mysteries[game.theme][0]] : junctions.river,
            )}
          >
            {book[10]?.choice === 1 ? '🙋' : book[6].choice ? '🗺️' : book[13]?.choice ? '⬅️' : '➡️'}
          </span>
        )}
        {book[11] && (
          <span className="nt-mark" style={{ left: '33%', top: '65%' }}>
            📻
          </span>
        )}
        {destinations.map((k) => {
          const site = places[k];
          return (
            <button
              key={k}
              className={'nt-site ' + (goal === k ? 'is-goal' : '')}
              style={pointStyle(site)}
              onClick={(e) => {
                e.stopPropagation();
                walk(site, k);
              }}
              aria-label={'Ir à ' + site.name}
            >
              {goal === k && <b className="nt-alert">!</b>}
              <span className="nt-place">{site.name}</span>
              {site.sprite > 0 ? <Sprite id={site.sprite} /> : <span className="nt-dot" />}
            </button>
          );
        })}
        <div className={'nt-player ' + (path.length ? 'walking' : '')} style={pointStyle(pos)}>
          <span className="nt-you" style={{ background: badge }}>
            {nickname || 'Você'}
          </span>
          <span style={{ transform: left ? 'scaleX(-1)' : '' }}>
            <Sprite id={0} />
          </span>
        </div>
        {path.length > 0 && <i className="nt-endpoint" style={pointStyle(path[path.length - 1])} />}
        {scene != null && station && (
          <div className={'nt-demo ' + (lost ? 'is-lost' : '')} style={pointStyle(pos)} aria-hidden>
            <b>{book.length === 7 ? sign : signs[scene]}</b>
            {following && (
              <span className="nt-walker">
                <Sprite id={1} />
              </span>
            )}
            {following && <strong>{lost ? '?' : '✓'}</strong>}
          </div>
        )}
        {!paused && tests && goal && station && scene == null && (
          <div className="nt-tests" style={pointStyle(station)}>
            {tests.map((label, i) => (
              <button
                key={label}
                disabled={tried?.includes(i)}
                onClick={(e) => {
                  e.stopPropagation();
                  const start = junctions[goal],
                    end = places[goal];
                  if (book.length === 7)
                    walk(i ? places[mysteries[game.theme][0]] : junctions.river, undefined, i);
                  else walk(end.x > start.x === !!i ? end : start, undefined, i);
                }}
              >
                <b>{tried?.includes(i) ? '✓' : signs[i]}</b>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {!tests && !path.length && near && near !== goal && (
        <button className="nt-near" onClick={() => onArrive(near)}>
          Explorar • {places[near].name}
        </button>
      )}
    </div>
  );
}
