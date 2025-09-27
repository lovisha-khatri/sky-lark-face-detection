import React, { useState } from 'react';

export default function CameraTile({ cam }) {
  const [alerts, setAlerts] = useState([]);
  const token = localStorage.getItem('token');

  const start = async () => {
    await fetch(`http://localhost:3000/api/cameras/${cam.id}/start`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }});
  };
  const stop = async () => {
    await fetch(`http://localhost:3000/api/cameras/${cam.id}/stop`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }});
  };

  return (
    <div className="card" style={{width:320}}>
      <div style={{display:'flex', justifyContent:'space-between'}}>
        <strong>{cam.name}</strong>
        <div>{cam.enabled ? 'Running' : 'Stopped'}</div>
      </div>
      <div style={{height:180, background:'#222', marginTop:8, display:'flex', alignItems:'center', justifyContent:'center', color:'#999'}}>
        <div>Live stream placeholder</div>
      </div>
      <div style={{marginTop:8, display:'flex', gap:8}}>
        <button onClick={start}>Start</button>
        <button onClick={stop}>Stop</button>
      </div>
      <div style={{marginTop:8}}>
        <strong>Recent alerts</strong>
        <ul>
          {alerts.length === 0 ? <li style={{color:'#777'}}>No alerts</li> : alerts.map(a=> <li key={a.id}>{JSON.stringify(a)}</li>)}
        </ul>
      </div>
    </div>
  );
}
