import { Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell.jsx';

// Pages
import PlantScorecard from './components/pages/PlantScorecard.jsx';
import ValueChain from './components/pages/ValueChain.jsx';
import AreaDashboard from './components/pages/AreaDashboard.jsx';
import EquipmentTower from './components/pages/EquipmentTower.jsx';
import Commentary from './components/pages/Commentary.jsx';
import CruiseControl from './components/pages/CruiseControl.jsx';
import DigitalTwin from './components/pages/DigitalTwin.jsx';
import ModelDeepDive from './components/pages/ModelDeepDive.jsx';
import BackendView from './components/pages/BackendView.jsx';
import ValueCreation from './components/pages/ValueCreation.jsx';

const App = () => {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<PlantScorecard />} />
        <Route path="/value-chain" element={<ValueChain />} />
        <Route path="/area/:areaId" element={<AreaDashboard />} />
        <Route path="/area/:areaId/tower" element={<EquipmentTower />} />
        <Route path="/area/:areaId/commentary" element={<Commentary />} />
        <Route path="/area/:areaId/cruise" element={<CruiseControl />} />
        <Route path="/area/:areaId/digital-twin" element={<DigitalTwin />} />
        <Route path="/area/:areaId/model" element={<ModelDeepDive />} />
        <Route path="/area/:areaId/model/:modelId" element={<ModelDeepDive />} />
        <Route path="/area/:areaId/backend" element={<BackendView />} />
        <Route path="/value-creation" element={<ValueCreation />} />
      </Route>
    </Routes>
  );
};

export default App;
