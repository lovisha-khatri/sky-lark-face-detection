import React, { useEffect, useState } from 'react';
import CameraTile from '../components/CameraTile';

export function Dashboard() {
  const [cams, setCams] = useState([]);
  const [wsMessages, setWsMessages] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetch('http://localhost:3000/api/cameras', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r=>r.json()).then(setCams);

    const ws = new WebSocket('ws://localhost:3000/ws');
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        setWsMessages(prev => [msg, ...prev].slice(0, 100));
      } catch (e) {}
    };
    return () => ws.close();
  }, []);

  return (
    <div style={{padding:20}}>
      <h1>Dashboard</h1>
      <div style={{display:'flex', gap:16, flexWrap:'wrap'}}>
        {cams.map(c => <CameraTile key={c.id} cam={c} />)}
      </div>
      <h3>Realtime events</h3>
      <div style={{maxHeight:200, overflow:'auto', background:'#111', color:'#fff', padding:8}}>
        {wsMessages.map((m,i) => <div key={i}><pre style={{margin:0}}>{JSON.stringify(m)}</pre></div>)}
      </div>
    </div>
  );
}
