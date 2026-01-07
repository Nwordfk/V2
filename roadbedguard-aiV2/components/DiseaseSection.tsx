import React from 'react';
import { DISEASES } from '../constants';

const DiseaseSection: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2 border-gray-300">
        路基主要病害特征
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DISEASES.map((d, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-md p-6 border-l-4 border-accent">
            <h3 className="text-xl font-bold text-gray-800 mb-2">{d.name}</h3>
            <p className="text-sm text-gray-500 mb-4 uppercase tracking-wider">{d.category}</p>
            
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-1">关键表征指标:</h4>
              <div className="flex flex-wrap gap-2">
                {d.indicators.map((tag, i) => (
                  <span key={i} className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <h4 className="text-sm font-semibold text-gray-700">病害描述:</h4>
              <p className="text-sm text-gray-600">{d.description}</p>
            </div>
            
            <div>
              <h4 className="text-sm font-semibold text-gray-700">外观特征:</h4>
              <p className="text-sm text-gray-600 italic">"{d.characteristics}"</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DiseaseSection;