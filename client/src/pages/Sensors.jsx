import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { FiBattery, FiWifi, FiMapPin } from 'react-icons/fi';

const Sensors = () => {
  const [sensors, setSensors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSensors = async () => {
      try {
        const res = await api.get('/sensors');
        setSensors(res.data.sensors);
      } catch (error) {
        console.error('Failed to load sensors', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSensors();
  }, []);

  if (loading) return <div className="loading">Loading sensors...</div>;

  return (
    <div className="sensors-page animate-fade-in">
      <header className="page-header" style={{ marginBottom: '2rem' }}>
        <h1>Sensor Network</h1>
        <p>Manage and monitor field sensor status</p>
      </header>

      <div className="sensors-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {sensors.map(sensor => (
          <div key={sensor._id} className="glass-card sensor-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>{sensor.name}</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{sensor.sensorId}</span>
              </div>
              <span className={`badge badge-${sensor.status === 'active' ? 'low' : sensor.status === 'faulty' ? 'critical' : 'medium'}`}>
                {sensor.status}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <FiMapPin /> <span>{sensor.location.zone} - {sensor.location.description}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>{sensor.type.replace('_', ' ').toUpperCase()}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiBattery /> Battery</span>
                  <span>{sensor.batteryLevel}%</span>
                </div>
                <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: sensor.batteryLevel > 20 ? 'var(--status-low)' : 'var(--status-critical)', width: `${sensor.batteryLevel}%` }}></div>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiWifi /> Signal</span>
                  <span>{sensor.signalStrength}%</span>
                </div>
                <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: 'var(--accent-primary)', width: `${sensor.signalStrength}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sensors;
