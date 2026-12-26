import { useState } from 'react';

type Toestand = 'slapend' | 'wakker';

function App(): React.JSX.Element {
  const [toestand, setToestand] = useState<Toestand>('slapend');

  const wissel = (): void => setToestand(toestand === 'slapend' ? 'wakker' : 'slapend');

  return (
    <>
     <div className="greep"/>
     <button className={`buddy ${toestand}`} onClick={wissel} aria-label="Buddy"/>
    </>
  )
}

export default App;