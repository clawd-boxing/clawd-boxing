import { lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import Landing from './screens/Landing';
import Lobby from './screens/Lobby';

// The arena pulls in the whole 3D game; load it only when a player enters.
const ArenaScreen = lazy(() => import('./screens/ArenaScreen'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/lobby" element={<Lobby />} />
      <Route
        path="/arena"
        element={
          <Suspense fallback={<div className="loading">Loading arena…</div>}>
            <ArenaScreen />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
