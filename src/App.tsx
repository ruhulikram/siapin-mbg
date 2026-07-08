import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Landing from './pages/Landing';
import Workspace from './pages/Workspace';
import Result from './pages/Result';
import { useAppStore } from './store/omprengStore';
import type { LaukItem, NutritionTargetGroup, MBGPreset } from './types';

function App() {
  const setCatalog = useAppStore(s => s.setCatalog);
  const setPresets = useAppStore(s => s.setPresets);
  const setTargetGroups = useAppStore(s => s.setTargetGroups);

  useEffect(() => {
    // Load all data files
    Promise.all([
      fetch('/data/katalog-lauk.json').then(r => r.json()),
      fetch('/data/mbg-presets.json').then(r => r.json()),
      fetch('/data/nutrition-targets.json').then(r => r.json()),
    ]).then(([katalog, presets, targets]) => {
      setCatalog(katalog.items as LaukItem[]);
      setPresets(presets.presets as MBGPreset[]);
      setTargetGroups(targets.groups as NutritionTargetGroup[]);
    }).catch(err => {
      console.error('Failed to load data:', err);
    });
  }, [setCatalog, setPresets, setTargetGroups]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/workspace" element={<Workspace />} />
        <Route path="/result" element={<Result />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
