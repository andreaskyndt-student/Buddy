import { useState, useEffect, useRef } from 'react';

type Toestand = 'slapend' | 'wakker';
type TellerProps = { waarde: number; kleur: string; }

function Teller({ waarde, kleur }: TellerProps): React.JSX.Element {
  return <span className={`teller ${kleur}`}>{waarde}</span>
}

function App(): React.JSX.Element {
  const [toestand, setToestand] = useState<Toestand>('slapend');
  const [modus, setModus] = useState<Modus>('gewoon');
  const [dorst, setDorst] = useState(false);
  const [tellers, setTellers] = useState<Tellers>({ kills: 0, diamonds: 0 });
  const [taken, setTaken] = useState<Taak[]>([]);
  const [nieuw, setNieuw] = useState('');
  const isWakker = modus === 'jagen' || modus === 'werken' || toestand === 'wakker';

  useEffect(() => {
    return window.api.onModus((modus) => {
      setModus(modus);
    });
  }, [])

  useEffect(() => {
    window.api.haalTeller().then(setTellers);
    window.api.haalTaken().then(setTaken);
    return window.api.onTeller(setTellers);
  }, [])

  useEffect(() => {
    return window.api.onWater(() => {
      setDorst(true);
    })
  }, [])

  const gedronken = (): void => {
    setDorst(false);
  }

  const start = useRef<{ x: number; y: number } | null>(null);
  const versleept = useRef(false);

  const pakVast = (e: React.PointerEvent<HTMLButtonElement>): void => {
    if (e.button !== 0) return

    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.screenX, y: e.screenY };
    versleept.current = false;
    window.api.sleepStart();
  }

  const beweeg = (e: React.PointerEvent): void => {
    if (!start.current) return

    const afstand = Math.hypot(e.screenX - start.current.x, e.screenY - start.current.y);
    if (afstand > 4) {
      versleept.current = true;
    }
    if (versleept.current) {
      window.api.sleep();
    }
  }

  const laatLos = (): void => {
    start.current = null;
  }

  const klik = (): void => {
    if (versleept.current) {
      versleept.current = false;
      return;
    }

    setToestand(toestand === 'slapend' ? 'wakker' : 'slapend');
  }

  const bewaar = (nieuweTaken: Taak[]): void => {
    setTaken(nieuweTaken);
    window.api.bewaarTaken(nieuweTaken);
  }

  const voegToe = (e: React.SubmitEvent<HTMLFormElement>): void => {
    e.preventDefault();

    const tekst = nieuw.trim();

    if (tekst === '') return;

    bewaar([...taken, { id: Date.now(), titel: tekst, klaar: false }]);
    setNieuw('');
  }

  const vinkAf = (id: number): void => {
    bewaar(taken.map((taak) => taak.id === id ? { ...taak, klaar: !taak.klaar } : taak));
  }

  const wisAlles = (): void => {
    bewaar([]);
  }

  return (
    <>
     {dorst && isWakker && (<button className="ballon" onClick={gedronken}>Drink wat water!</button>)}
     <button
        className={`buddy ${toestand} ${modus}`}
        onPointerDown={pakVast}
        onPointerMove={beweeg}
        onPointerUp={laatLos}
        onPointerCancel={laatLos}
        onClick={klik}
        onContextMenu={window.api.wisselJaagmodus}
        aria-label="Buddy"
      />
      {modus === 'werken' && <div className="bord">
        <div className="kop">
          <h1>To-do lijstje</h1>
          {taken.length > 0 && <button onClick={wisAlles}>Wis</button>}
        </div>
        <ul>
          {taken.map((taak) => (
            <li key={taak.id}>
              <label className={taak.klaar ? 'klaar' : ''}>
                <input
                  type="checkbox"
                  checked={taak.klaar}
                  onChange={() => {
                    vinkAf(taak.id);
                  }}
                />
                {taak.titel}
              </label>
            </li>
          ))}
        </ul>
        <form onSubmit={voegToe}>
          <input
            type="text"
            value={nieuw}
            onChange={(e) => setNieuw(e.target.value)}
            placeholder="Nieuwe taak"
          />
        </form>
      </div>}
      {modus === 'jagen' && <div className="tellers">
        <Teller waarde={tellers.diamonds} kleur="blue" />
        <Teller waarde={tellers.kills} kleur="white" />
      </div>}
    </>
  )
}

export default App;