import { useState, useEffect, useRef } from 'react';

type Toestand = 'slapend' | 'wakker';

function App(): React.JSX.Element {
  const [toestand, setToestand] = useState<Toestand>('slapend');
  const [dorst, setDorst] = useState(false);
  const [aantal, setAantal] = useState(0);
  const [jaagmodus, setJaagmodus] = useState(false);

  useEffect(() => {
    return window.api.onJaagmodus((aan) => {
      setJaagmodus(aan);
      setToestand(aan ? 'wakker' : 'slapend');
    });
  }, [])

  useEffect(() => {
    window.api.haalTeller().then(setAantal);
    return window.api.onTeller(setAantal);
  }, [])

  useEffect(() => {
    return window.api.onWater(() => {
      setToestand('wakker');
      setDorst(true);
    })
  }, [])

  const gedronken = (): void => {
    setDorst(false);
    setToestand(jaagmodus ? 'wakker' : 'slapend');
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
     {dorst && (<button className="ballon" onClick={gedronken}>Drink wat water!</button>)}
     <button
        className={`buddy ${jaagmodus ? 'jagend' : toestand}`}
        onPointerDown={pakVast}
        onPointerMove={beweeg}
        onPointerUp={laatLos}
        onPointerCancel={laatLos}
        onClick={klik}
        onContextMenu={window.api.wisselJaagmodus}
        aria-label="Buddy"
      />
      {jaagmodus && <span className="teller">{aantal}</span>}
    </>
  )
}

export default App;