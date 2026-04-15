import React from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getEquipment } from '../../data/equipmentData.js';

const Breadcrumb = () => {
  const location = useLocation();
  const params = useParams();

  const getBreadcrumbItems = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const items = [{ label: 'Plant Overview', path: '/' }];

    if (pathSegments.length === 0) return items;

    // /value-chain
    if (pathSegments[0] === 'value-chain') {
      items.push({ label: 'Value Chain', path: '/value-chain' });
      return items;
    }

    // /value-creation
    if (pathSegments[0] === 'value-creation') {
      items.push({ label: 'Value Creation', path: '/value-creation' });
      return items;
    }

    // /area/:areaId routes
    if (pathSegments[0] === 'area' && params.areaId) {
      items.push({ label: 'Value Chain', path: '/value-chain' });

      const equipment = getEquipment(params.areaId);
      const equipmentName = equipment ? equipment.name : params.areaId;
      items.push({ label: equipmentName, path: `/area/${params.areaId}` });

      // Sub-routes
      if (pathSegments[2] === 'tower') {
        items.push({ label: 'Control Tower', path: `/area/${params.areaId}/tower` });
      } else if (pathSegments[2] === 'commentary') {
        items.push({ label: 'Commentary', path: `/area/${params.areaId}/commentary` });
      } else if (pathSegments[2] === 'cruise') {
        items.push({ label: 'Cruise Control', path: `/area/${params.areaId}/cruise` });
      } else if (pathSegments[2] === 'digital-twin') {
        items.push({ label: 'Digital Twin', path: `/area/${params.areaId}/digital-twin` });
      } else if (pathSegments[2] === 'model') {
        items.push({ label: 'Model Deep Dive', path: `/area/${params.areaId}/model` });
        if (params.modelId) {
          items.push({ label: `Model ${params.modelId}`, path: `/area/${params.areaId}/model/${params.modelId}` });
        }
      } else if (pathSegments[2] === 'backend') {
        items.push({ label: 'Backend View', path: `/area/${params.areaId}/backend` });
      }
    }

    return items;
  };

  const items = getBreadcrumbItems();

  return (
    <nav className="flex items-center gap-1 text-sm mb-4">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1">
          {idx > 0 && <ChevronRight size={16} className="text-steel-400 mx-1" />}
          {idx === items.length - 1 ? (
            <span className="text-steel-600 font-medium">{item.label}</span>
          ) : (
            <Link
              to={item.path}
              className="hover:underline transition-colors"
              style={{ color: '#7B2D8E' }}
            >
              {item.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
};

export default Breadcrumb;
