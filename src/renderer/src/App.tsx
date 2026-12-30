import { useState, useEffect, useRef } from 'react';

type Toestand = 'slapend' | 'wakker';
type Modus = 'gewoon' | 'jagen' | 'werken';
type TellerProps = { waarde: number; kleur: string; }

function Teller({ waarde, kleur }: TellerProps): React.JSX.Element {
  return <span className={`teller ${kleur}`}>{waarde}</span>
}

function App(): React.JSX.Element {
  const [toestand, setToestand] = useState<Toestand>('slapend');
  const [modus, setModus] = useState<Modus>('gewoon');
  const [dorst, setDorst] = useState(false);
  const [tellers, setTellers] = useState<Tellers>({ kills: 0, diamonds: 0 });
  const isWakker = modus === 'jagen' || modus === 'werken' || toestand === 'wakker';

  useEffect(() => {
    return window.api.onModus((modus) => {
      setModus(modus);
    });
  }, [])

  useEffect(() => {
    window.api.haalTeller().then(setTellers);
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
      {modus === 'jagen' && <div className="tellers">
        <Teller waarde={tellers.diamonds} kleur="blue" />
        <Teller waarde={tellers.kills} kleur="white" />
      </div>}
    </>
  )
}

export default App;