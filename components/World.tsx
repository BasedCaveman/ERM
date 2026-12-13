'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Backpack,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  Search,
  Settings2,
  Sprout,
  Sun,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  chapter,
  destinations,
  mysteries,
  places,
  strategies,
  type Adventure,
  type Place,
  type Theme,
  type Turn,
} from '../lib/adventure';
import type { ChildProfile } from '../lib/child-profiles';
import Town, { chirp, Sprite } from './Town';
import '@fontsource-variable/baloo-2';
import '@fontsource-variable/nunito';
import './world.css';

type Props = {
  profile?: ChildProfile;
  saved?: Adventure;
  theme?: string;
  interests: string[];
  ready: boolean;
  memoryOnly: boolean;
  onSave: (game: Adventure, note?: { missionTitle: string; observation: string; decision: string }) => void;
  openNotebook: (view: 'gateway' | 'fieldbook') => void;
  visit: () => void;
};
type Panel = 'mission' | 'map' | 'bag' | 'help' | 'place' | 'theme' | 'ending' | 'restart';
const start = (theme: Theme, duo = false): Adventure => ({ theme, duo, book: [] });
const goals: Record<Place, string> = {
  garden: 'Ir à horta',
  shop: 'Ir à oficina',
  school: 'Ir à escola',
  river: 'Ir à ponte',
  fair: 'Ir à feira',
};
const themes = Object.keys(mysteries) as Theme[];
function recap(game: Adventure, i: number) {
  const c = chapter(game, i),
    t = game.book[i];
  return {
    missionTitle: c.title,
    observation:
      'Meu palpite: ' +
      c.guesses[t.first] +
      '. ' +
      (t.peer == null ? '' : 'Na dupla: ' + c.guesses[t.peer] + '. ') +
      t.trials.map((j) => c.tests[j] + ' → ' + c.results[j]).join(' '),
    decision:
      c.tests[t.choice!] +
      '. ' +
      (t.revision == null ? '' : 'Depois dos testes: ' + c.guesses[t.revision] + '. ') +
      strategies[t.strategy!] +
      '. ' +
      c.word +
      ' • ' +
      c.meaning,
  };
}

export default function World({
  profile,
  theme,
  interests,
  saved,
  ready,
  memoryOnly,
  onSave,
  openNotebook,
  visit,
}: Props) {
  const game = saved ?? start(themes.find((key) => key === theme) ?? 'horta-clima');
  const [panel, setPanel] = useState<Panel>();
  const [visited, setVisited] = useState<Place>('garden');
  const [move, setMove] = useState<{ at: Place }>();
  const [sound, setSound] = useState(false);
  const [second, setSecond] = useState(false);
  const [remember, setRemember] = useState(false);
  const [review, setReview] = useState<number>();
  const dialog = useRef<HTMLDialogElement>(null);
  const count = game.book.length,
    finished = count === 14;
  const c = chapter(game, Math.min(13, count)),
    site = places[c.at],
    t = game.turn;
  const last = count > 0 ? chapter(game, count - 1) : null;
  const hero = profile?.displayName ?? 'Explorador';
  const testing = !!t && (!game.duo || t.peer != null) && t.choice == null && t.trials.length < 2;
  const stage = !t
    ? remember || !last
      ? 'guess'
      : 'recall'
    : game.duo && t.peer == null
      ? 'pass'
      : t.choice == null
        ? testing
          ? 'test'
          : t.revision == null
            ? 'revise'
            : 'compare'
        : t.strategy == null
          ? 'reflect'
          : 'learn';
  const title =
    stage === 'pass'
      ? 'Vez da dupla'
      : stage === 'revise'
        ? 'O que mudou?'
        : stage === 'compare'
          ? 'Qual é o plano?'
          : stage === 'reflect'
            ? 'Como você descobriu?'
            : stage === 'learn'
              ? c.word
              : stage === 'recall'
                ? 'Você lembra?'
                : c.title;
  useEffect(() => {
    if (panel) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
      dialog.current?.focus();
    } else dialog.current?.close();
  }, [panel, stage, second, review, t?.trials.length]);
  function close() {
    setPanel(undefined);
    setReview(undefined);
    setSecond(false);
  }
  function travel(at: Place) {
    close();
    setMove({ at });
  }
  function save(turn: Turn) {
    onSave({ ...game, turn });
  }
  function revise(patch: Partial<Turn>) {
    if (t) save({ ...t, ...patch });
  }
  function finish() {
    if (!t || t.strategy == null) return;
    const next = { ...game, turn: undefined, book: [...game.book, t] };
    onSave(next, recap(next, count));
    if (sound) chirp(true);
    setRemember(false);
    close();
    if (count === 13) setPanel('ending');
  }
  function options(items: string[], action: (i: number) => void) {
    return (
      <div className="nt-options">
        {items.map((item, i) => (
          <button key={item} onClick={() => action(i)}>
            {item}
            <ChevronRight size={19} />
          </button>
        ))}
      </div>
    );
  }
  const memo = review != null && game.book[review] ? recap(game, review) : undefined;
  const npc = panel === 'place' ? places[visited] : site;
  const prior = game.book[count - 1];
  const chooseTest = (i: number) => {
    if (!testing || !t || t.trials.includes(i)) return;
    revise({ trials: [...t.trials, i] });
    if (sound) chirp();
    setPanel('mission');
  };
  return (
    <main className="nt" aria-label="Brota! Nossa Terra">
      <Town
        key={String(ready)}
        game={game}
        goal={finished ? undefined : c.at}
        paused={!!panel || !ready}
        go={move}
        tests={testing ? c.tests : undefined}
        signs={c.signs}
        tried={t?.trials}
        onTest={chooseTest}
        badge={profile?.avatarColor ?? '#18674e'}
        nickname={profile?.displayName}
        sound={sound}
        onArrive={(at) => {
          setVisited(at);
          setPanel(!finished && at === c.at ? 'mission' : 'place');
        }}
      />
      <header className="nt-bar">
        <h1 className="nt-brand">
          <Sprout strokeWidth={3} />
          Brota<span>!</span>
        </h1>
        <button
          className="nt-progress"
          onClick={() => setPanel('map')}
          aria-label={'Nossa Terra, ' + count + ' de 14 missões. Ver mapa'}
        >
          <Sun size={23} fill="#ffc340" color="#ed9319" />
          <span>Nossa Terra</span>
          <i />
          <Sprout size={19} strokeWidth={3} />
          {count}/14
        </button>
        <nav>
          <button
            className="nt-round"
            aria-label={sound ? 'Desligar som' : 'Ligar som'}
            onClick={() => {
              if (!sound) chirp();
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button className="nt-round" aria-label="Ajuda" onClick={() => setPanel('help')}>
            <CircleHelp />
          </button>
          <button className="nt-round nt-bag" aria-label="Minha mochila" onClick={() => setPanel('bag')}>
            <Backpack />
          </button>
        </nav>
      </header>
      <section className="nt-task" aria-live="polite">
        <div className="nt-task-row">
          <span className="nt-medal">
            <Search strokeWidth={3} />
          </span>
          <div>
            <small>
              {finished ? 'Trilha completa' : 'Missão ' + String(count + 1).padStart(2, '0') + ' de 14'}
            </small>
            <h2>{finished ? 'Nossa Terra' : c.title}</h2>
          </div>
        </div>
        {!finished && (
          <p>
            {testing
              ? 'Toque em uma pista para testar.'
              : t
                ? 'Continue sua descoberta.'
                : count === 0
                  ? c.ask
                  : 'Siga a trilha até ' + site.name.toLowerCase() + '.'}
          </p>
        )}
        <button
          className="nt-main"
          disabled={!ready}
          onClick={() => (finished ? setPanel('ending') : t && !testing ? setPanel('mission') : travel(c.at))}
        >
          {!ready ? 'Abrindo…' : finished ? 'Ver descobertas' : t ? 'Continuar' : goals[c.at]}
          <ArrowRight size={21} strokeWidth={3} />
        </button>
      </section>
      <button className="nt-map-button" aria-label="Abrir mapa" onClick={() => setPanel('map')}>
        <MapIcon />
        <span>Mapa</span>
      </button>
      {memoryOnly && <div className="nt-warning">O progresso só dura até fechar.</div>}
      <dialog
        ref={dialog}
        className="nt-sheet"
        aria-label={panel === 'mission' ? title : 'Nossa Terra'}
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <section>
          <button className="nt-close" aria-label="Fechar" onClick={close}>
            <X />
          </button>
          {panel === 'mission' && (
            <>
              <div className="nt-who">
                <Sprite id={npc.sprite} />
                <small>
                  {npc.speaker} • Missão {count + 1}
                </small>
              </div>
              <h2>{title}</h2>
              {stage === 'recall' && last && (
                <>
                  <p>
                    {prior.strategy === 3
                      ? 'Ficou uma dúvida. Mostre as pistas para alguém. O que vocês querem testar de novo?'
                      : prior.peer != null
                        ? 'Troquem de papel. Conte o que sua dupla percebeu na última missão.'
                        : 'Sem olhar a mochila, conte ou mostre qual pista ajudou na missão anterior.'}
                  </p>
                  <details
                    onToggle={(e) => {
                      if (e.currentTarget.open) e.currentTarget.scrollIntoView({ block: 'nearest' });
                    }}
                  >
                    <summary>Conferir a pista</summary>
                    <p>
                      {last.results[prior.choice!]} {last.meaning}
                    </p>
                  </details>
                  <button className="nt-main" onClick={() => setRemember(true)}>
                    Começar a investigação <ArrowRight />
                  </button>
                </>
              )}
              {stage === 'guess' && (
                <>
                  <p>{c.ask}</p>
                  <button
                    className="nt-mode"
                    aria-pressed={game.duo}
                    onClick={() => onSave({ ...game, duo: !game.duo })}
                  >
                    <Users size={19} />
                    {game.duo ? 'Em dupla • jogar só' : 'Jogar em dupla'}
                    <Settings2 size={16} />
                  </button>
                  <h3>{game.duo ? 'Pessoa 1, qual é seu palpite?' : 'Qual é seu palpite?'}</h3>
                  {options(c.guesses, (first) => save({ first, trials: [] }))}
                </>
              )}
              {stage === 'pass' &&
                (!second ? (
                  <>
                    <p>
                      Passe o aparelho para quem está com você. Guarde seu palpite em segredo por enquanto.
                    </p>
                    <button className="nt-main" onClick={() => setSecond(true)}>
                      É minha vez <ArrowRight />
                    </button>
                    <button className="nt-link" onClick={() => onSave({ ...game, duo: false })}>
                      Continuar sem dupla
                    </button>
                  </>
                ) : (
                  <>
                    <p>{c.ask}</p>
                    <h3>Qual é o seu palpite?</h3>
                    {options(c.guesses, (peer) => {
                      revise({ peer });
                      setSecond(false);
                    })}
                  </>
                ))}
              {t && stage === 'test' && (
                <>
                  {!t.trials.length ? (
                    <>
                      <p>Seu palpite • {c.guesses[t.first]}</p>
                      {t.peer != null && (
                        <p>
                          Outro palpite • {c.guesses[t.peer]}. Cada um conta por quê. Combinem o que testar
                          primeiro.
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="nt-result">
                        {c.signs[t.trials[0]]} {c.results[t.trials[0]]}
                      </p>
                      <p>{game.duo ? 'Troquem o aparelho. ' : ''}Vamos conferir de outro jeito?</p>
                    </>
                  )}
                  <button className="nt-main" onClick={close}>
                    Procurar no cenário <Search />
                  </button>
                </>
              )}
              {t && stage === 'revise' && (
                <>
                  <p>
                    Você pensou em “{c.guesses[t.first]}”.{' '}
                    {t.peer != null && 'Sua dupla pensou em “' + c.guesses[t.peer] + '”.'}
                  </p>
                  {t.trials.slice(0, 2).map((i) => (
                    <p className="nt-result" key={i}>
                      {c.signs[i]} {c.results[i]}
                    </p>
                  ))}
                  <h3>
                    {t.peer == null
                      ? 'E agora, o que você acha?'
                      : t.peer === t.first
                        ? 'Vocês pensaram igual. Que pista poderia mudar a ideia?'
                        : 'Palpites diferentes! Cada um mostra uma pista. O que faz sentido agora?'}
                  </h3>
                  {options(c.guesses, (revision) => revise({ revision }))}
                  <button
                    className="nt-link"
                    onClick={() => {
                      revise({ trials: [] });
                      travel(c.at);
                    }}
                  >
                    Testar outra vez
                  </button>
                </>
              )}
              {t && stage === 'compare' && (
                <>
                  <p>
                    {t.first === t.revision ? 'Você manteve a ideia' : 'Você mudou de ideia'}:{' '}
                    {c.guesses[t.revision!]}.{' '}
                    {game.duo
                      ? 'Contem que parte da ideia do outro ajudou.'
                      : 'Qual pista fez você pensar assim?'}
                  </p>
                  {t.trials.map((i) => (
                    <p className="nt-result" key={i}>
                      {c.signs[i]} {c.results[i]}
                    </p>
                  ))}
                  <h3>
                    {count === 0
                      ? 'Que pista ajudou mais?'
                      : game.duo
                        ? 'Qual ideia vocês vão levar juntos?'
                        : 'O que você vai levar adiante?'}
                  </h3>
                  {options(c.tests, (choice) => revise({ choice }))}
                  <button className="nt-link" onClick={() => revise({ revision: undefined })}>
                    Rever meu palpite
                  </button>
                </>
              )}
              {t && stage === 'reflect' && (
                <>
                  <p>
                    {c.tests[t.choice!]} • {c.results[t.choice!]}
                  </p>
                  <p>
                    {game.duo
                      ? 'Contem um ao outro o que aprenderam juntos.'
                      : 'Conte ou mostre o que fez você manter ou mudar seu palpite.'}
                  </p>
                  {options(strategies, (strategy) => revise({ strategy }))}
                  <button className="nt-link" onClick={() => revise({ choice: undefined })}>
                    <RotateCcw size={16} /> Rever a decisão
                  </button>
                </>
              )}
              {t && stage === 'learn' && (
                <>
                  <p>{c.meaning}</p>
                  <p className="nt-result">{c.transfer}</p>
                  {t.strategy === 3 && <p>Mostre a alguém as duas pistas. O que essa pessoa reparou?</p>}
                  <button className="nt-main" onClick={finish}>
                    Guardar na mochila <Backpack />
                  </button>
                  <button
                    className="nt-link"
                    onClick={() => revise({ strategy: undefined, choice: undefined })}
                  >
                    Comparar de novo
                  </button>
                </>
              )}
            </>
          )}
          {panel === 'place' && (
            <>
              <div className="nt-who">
                <Sprite id={npc.sprite} />
                <small>{npc.speaker}</small>
              </div>
              <h2>{npc.name}</h2>
              <p>{count > 0 && visited === mysteries[game.theme][0] ? mysteries[game.theme][7] : npc.tip}</p>
              {visited === 'fair' && game.book[11] && (
                <p>📻 No rádio da turma: {chapter(game, 11).tests[game.book[11].choice!]}</p>
              )}
              {visited === 'river' && game.book[7] && (
                <p>
                  {game.book[10]?.choice === 1
                    ? 'Os guias estão na curva.'
                    : game.book[7].choice && !game.book[10]
                      ? 'A placa ficou na chegada. Falta uma pista aqui.'
                      : 'A placa está aqui na curva.'}
                </p>
              )}
              {count === 0 &&
                !t &&
                themes
                  .filter((k) => mysteries[k][0] === visited)
                  .map((key) => (
                    <button
                      className="nt-main"
                      key={key}
                      onClick={() => {
                        onSave(start(key, game.duo));
                        setPanel('mission');
                      }}
                    >
                      {mysteries[key][1]} <ArrowRight />
                    </button>
                  ))}
              {!finished && (
                <button className="nt-link" onClick={() => travel(c.at)}>
                  {goals[c.at]} <ChevronRight />
                </button>
              )}
            </>
          )}
          {panel === 'map' && (
            <>
              <small>Mapa da região</small>
              <h2>Nossa Terra</h2>
              <img
                className="nt-mini"
                src="/images/terra.webp"
                alt="Escola à esquerda, oficina ao centro e horta à direita. Feira e ponte ao sul."
              />
              {!count && !t && (
                <button className="nt-link" onClick={() => setPanel('theme')}>
                  <Search />
                  Escolher mistério
                </button>
              )}
              <div className="nt-options">
                {destinations.map((at) => (
                  <button key={at} onClick={() => travel(at)}>
                    <MapPin />
                    {places[at].name}
                    {!finished && at === c.at && <small>Missão {count + 1}</small>}
                    <ChevronRight />
                  </button>
                ))}
              </div>
            </>
          )}
          {panel === 'help' && (
            <>
              <small>Como jogar</small>
              <h2>Vamos explorar?</h2>
              <p>
                Toque no chão para andar. Use também as setas ou W A S D. Toque em um lugar para visitar. O
                sinal amarelo indica sua missão.
              </p>
              <p>
                Dê um palpite, procure duas pistas e conte o que mudou. Para jogar com alguém, escolha “Jogar
                em dupla” antes de dar seu palpite.
              </p>
              <p>Use apelidos. Não coloque nomes reais nem endereços. Suas pistas ficam neste navegador.</p>
              <button className="nt-main" onClick={close}>
                Entendi <Check />
              </button>
            </>
          )}
          {panel === 'bag' && !memo && (
            <>
              <small>Minha mochila</small>
              <h2>{hero}</h2>
              <p>
                {interests.join(' • ') || 'Nossa Terra'} ·{' '}
                {memoryOnly ? 'Só nesta sessão' : 'Só neste navegador'}
              </p>
              <p>
                {mysteries[game.theme][8]} {mysteries[game.theme][1]}
              </p>
              <div className="nt-options">
                <button onClick={() => openNotebook('gateway')}>
                  <Settings2 />
                  Perfil e interesses
                  <ChevronRight />
                </button>
                {profile && (
                  <button onClick={() => openNotebook('fieldbook')}>
                    <BookOpen />
                    Caderno de campo
                    <ChevronRight />
                  </button>
                )}
                {profile && (
                  <button onClick={visit}>
                    Jogar como visitante
                    <ChevronRight />
                  </button>
                )}
                {!count && !t && (
                  <button onClick={() => setPanel('theme')}>
                    <Search />
                    Escolher mistério
                    <ChevronRight />
                  </button>
                )}
                <button onClick={() => setPanel('help')}>
                  <CircleHelp />
                  Como jogar
                  <ChevronRight />
                </button>
              </div>
              {!profile && <p>A aventura de visitante fica separada dos perfis.</p>}
              <h3>Descobertas • {count}/14</h3>
              {!count && <p>Guarde a primeira pista para abrir seu diário.</p>}
              {game.book.map((_, i) => (
                <button key={i} className="nt-link" onClick={() => setReview(i)}>
                  {i + 1}. {chapter(game, i).word} <ChevronRight size={17} />
                </button>
              ))}
              <a className="nt-link" href="/materials/trilha-nossa-terra-caderno-da-crianca.pdf" download>
                Caderno para imprimir
              </a>
              {(!!count || !!t) && (
                <button className="nt-link" onClick={() => setPanel('restart')}>
                  Recomeçar aventura
                </button>
              )}
            </>
          )}
          {panel === 'bag' && memo && review != null && (
            <>
              <small>Descoberta {review + 1}</small>
              <h2>{memo.missionTitle}</h2>
              <p>{memo.observation}</p>
              <p>{memo.decision}</p>
              <p className="nt-result">{chapter(game, review).transfer}</p>
              <button className="nt-link" onClick={() => setReview(undefined)}>
                Voltar à mochila
              </button>
            </>
          )}
          {panel === 'restart' && (
            <>
              <h2>Recomeçar?</h2>
              <p>
                Isso apaga as tentativas e descobertas desta aventura na mochila. As anotações do caderno de
                campo continuam lá.
              </p>
              <button className="nt-main" onClick={() => setPanel('theme')}>
                Escolher nova aventura
              </button>
              <button className="nt-link" onClick={close}>
                Cancelar
              </button>
            </>
          )}
          {panel === 'theme' && (
            <>
              <small>Sua escolha</small>
              <h2>Qual mistério?</h2>
              {options(
                themes.map((key) => mysteries[key][8] + ' ' + mysteries[key][1]),
                (i) => {
                  onSave(start(themes[i], game.duo));
                  setRemember(false);
                  close();
                },
              )}
            </>
          )}
          {panel === 'ending' && (
            <>
              <small>14 missões • Nossa Terra</small>
              <h2>Agora é com a turma!</h2>
              <p>
                Na curva ficou{' '}
                {game.book[10].choice ? 'uma dupla de guias' : game.book[6].choice ? 'um mapa' : 'uma seta'}.{' '}
                {game.book[13].choice
                  ? 'Vocês viraram o sinal e a turma achou o caminho!'
                  : 'A turma passou da curva. Como mudar o sinal para quem vem do outro lado?'}
              </p>
              <p>
                Escolham um caminho real com um adulto. Desenhem juntos, troquem de mapa e testem. Combinem um
                dia para ver o que mudou.
              </p>
              <button className="nt-main" onClick={() => setPanel('bag')}>
                Rever nossas pistas <Backpack />
              </button>
            </>
          )}
        </section>
      </dialog>
    </main>
  );
}
