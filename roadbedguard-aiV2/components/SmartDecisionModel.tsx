import React, { useState, useEffect } from 'react';
import { REINFORCEMENT_MEASURES } from '../constants';
import { SegmentInput, SegmentResult, ProjectResult, MeasureUsage, ReinforcementMeasure } from '../types';
import DisasterSimulation from './DisasterSimulation';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

// TOPSIS Weights (Technical, Time, Cost, Durability, Eco)
const TOPSIS_WEIGHTS = {
  tech: 0.35,
  time: 0.25,
  cost: 0.20,
  dura: 0.15,
  eco: 0.05
};

const SmartDecisionModel: React.FC = () => {
  // --- State ---
  const [segments, setSegments] = useState<SegmentInput[]>([
    {
      id: 'seg-1',
      name: 'K100+200 左侧路堤',
      roadLevel: 'highway',
      subgradeType: 'fill',
      rockType: 'granite',
      compaction: 92,
      width: 26,
      height: 6,
      rainfall: 50,
      groundWater: 1.5,
      temperature: 25,
      load: 5,
      disasterArea: 200, 
      crackDensity: 0.1,
      crackWidth: 5, 
      collapseRatio: 10,
      settlementLevel: 'medium'
    }
  ]);
  const [activeSegmentId, setActiveSegmentId] = useState<string>('seg-1');
  const [hasVisualInfo, setHasVisualInfo] = useState(true);
  
  // Resource Planning State
  const [personnelCount, setPersonnelCount] = useState<number>(20); // Default personnel
  
  const [projectResult, setProjectResult] = useState<ProjectResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [activeResultTab, setActiveResultTab] = useState<'summary' | string>('summary'); 

  const activeSegment = segments.find(s => s.id === activeSegmentId) || segments[0];

  // --- Segment Management ---
  const addSegment = () => {
    const newId = `seg-${segments.length + 1}`;
    setSegments([...segments, {
      ...segments[0],
      id: newId,
      name: `新建路段 ${segments.length + 1}`,
      disasterArea: 50
    }]);
    setActiveSegmentId(newId);
  };

  const removeSegment = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (segments.length > 1) {
      const newSegments = segments.filter(s => s.id !== id);
      setSegments(newSegments);
      if (activeSegmentId === id) setActiveSegmentId(newSegments[0].id);
    }
  };

  const updateSegment = (field: keyof SegmentInput, value: any) => {
    setSegments(segments.map(s => s.id === activeSegmentId ? { ...s, [field]: value } : s));
  };

  // --- Logic Engine ---

  // Helper: Weighted TOPSIS Ranking
  const calculateTOPSIS = (candidates: ReinforcementMeasure[], damageLevel: string): (ReinforcementMeasure & { topsisScore: number })[] => {
     if (candidates.length === 0) return [];

     // 1. Construct Decision Matrix
     // Criteria: [Reliability(+), Time(-), Cost(-), Durability(+), Eco(+)]
     // Note: Time and Cost are negative criteria (lower is better).
     // We map them: Reliability(0-10), TimeIndex(1-10), CostIndex(1-10), Durability(0-10), Eco(0-10)
     
     const matrix = candidates.map(c => ({
       id: c.id,
       c1: c.technicalReliability, // Maximize
       c2: c.timeIndex, // Minimize
       c3: c.costIndex, // Minimize
       c4: c.durability, // Maximize
       c5: c.ecoFriendliness // Maximize
     }));

     // 2. Normalization (Vector Normalization)
     const denoms = { c1:0, c2:0, c3:0, c4:0, c5:0 };
     ['c1','c2','c3','c4','c5'].forEach(k => {
        // @ts-ignore
        denoms[k] = Math.sqrt(matrix.reduce((sum, row) => sum + Math.pow(row[k], 2), 0));
     });

     // 3. Calculate Weighted Normalized Ratings
     const weighted = matrix.map(row => ({
       id: row.id,
       c1: (row.c1 / denoms.c1) * TOPSIS_WEIGHTS.tech,
       c2: (row.c2 / denoms.c2) * TOPSIS_WEIGHTS.time,
       c3: (row.c3 / denoms.c3) * TOPSIS_WEIGHTS.cost,
       c4: (row.c4 / denoms.c4) * TOPSIS_WEIGHTS.dura,
       c5: (row.c5 / denoms.c5) * TOPSIS_WEIGHTS.eco,
     }));

     // 4. Identify Ideal (A+) and Negative-Ideal (A-) Solutions
     // Maximize c1, c4, c5. Minimize c2, c3.
     const ideal = {
       c1: Math.max(...weighted.map(r => r.c1)),
       c2: Math.min(...weighted.map(r => r.c2)),
       c3: Math.min(...weighted.map(r => r.c3)),
       c4: Math.max(...weighted.map(r => r.c4)),
       c5: Math.max(...weighted.map(r => r.c5)),
     };
     const negIdeal = {
       c1: Math.min(...weighted.map(r => r.c1)),
       c2: Math.max(...weighted.map(r => r.c2)),
       c3: Math.max(...weighted.map(r => r.c3)),
       c4: Math.min(...weighted.map(r => r.c4)),
       c5: Math.min(...weighted.map(r => r.c5)),
     };

     // 5. Calculate Separation Measures and Closeness Coefficient
     return candidates.map(c => {
       const w = weighted.find(w => w.id === c.id)!;
       const distPos = Math.sqrt(
         Math.pow(w.c1 - ideal.c1, 2) + Math.pow(w.c2 - ideal.c2, 2) + 
         Math.pow(w.c3 - ideal.c3, 2) + Math.pow(w.c4 - ideal.c4, 2) + 
         Math.pow(w.c5 - ideal.c5, 2)
       );
       const distNeg = Math.sqrt(
         Math.pow(w.c1 - negIdeal.c1, 2) + Math.pow(w.c2 - negIdeal.c2, 2) + 
         Math.pow(w.c3 - negIdeal.c3, 2) + Math.pow(w.c4 - negIdeal.c4, 2) + 
         Math.pow(w.c5 - negIdeal.c5, 2)
       );
       const score = distNeg / (distPos + distNeg);
       return { ...c, topsisScore: score };
     }).sort((a, b) => b.topsisScore - a.topsisScore);
  };

  // Helper: Multivariate Time Estimation
  const calculateDynamicTime = (baseManHours: number, personnel: number): number => {
      // Logic: Time = ManHours / (Personnel * EfficiencyFactor)
      // Efficiency drops as personnel increases (diminishing returns)
      // Efficiency = 1 - 0.01 * (Personnel - 5) [Mock]
      // Threshold: Max 50 people effective for typical road section
      
      const effectivePersonnel = Math.min(personnel, 50);
      const crowdInefficiency = Math.max(0, (effectivePersonnel - 5) * 0.005);
      const efficiency = 1.0 - crowdInefficiency; 
      
      // Min hours constraint (e.g. concrete curing time cannot be sped up by people)
      const minProcessTime = baseManHours * 0.2; // 20% is fixed process time
      const workTime = (baseManHours * 0.8) / (effectivePersonnel * efficiency);
      
      return minProcessTime + workTime;
  };

  const analyzeSegment = (input: SegmentInput): SegmentResult => {
    // 1. Interaction Risk Scoring (Factor Coupling)
    
    // Base Scores
    let visualScore = input.collapseRatio * 2.5 + input.crackWidth * 8;
    visualScore = Math.min(100, visualScore);

    let envScore = Math.max(input.rainfall/1.5, input.groundWater < 2 ? (2-input.groundWater)*50 : 0);
    
    // Soil Sensitivity
    let geoScore = 30;
    if (input.rockType === 'clay') geoScore = 60;
    if (input.rockType === 'soft_rock') geoScore = 50;
    if (input.rockType === 'granite') geoScore = 40;

    // --- INTERACTION EFFECT ---
    // If Rain is high AND Soil is sensitive, risk multiplies
    let interactionFactor = 1.0;
    if (input.rainfall > 50 && (input.rockType === 'clay' || input.rockType === 'granite')) {
        interactionFactor = 1.5; // Synergistic risk
    }

    const riskScore = ((visualScore * 0.35) + (envScore * 0.25) + (geoScore * 0.20 * interactionFactor) + (input.load * 2));

    // 2. Damage Level
    let damageLevel: 'A' | 'B' | 'C' | 'D' = 'A';
    let disasterType = '轻微变形';
    if (input.collapseRatio > 35 || riskScore > 85) { damageLevel = 'D'; disasterType = '路基损毁/塌方'; }
    else if (riskScore > 65) { damageLevel = 'C'; disasterType = '严重破坏/滑移'; }
    else if (riskScore > 40) { damageLevel = 'B'; disasterType = '中度沉降/开裂'; }
    else { damageLevel = 'A'; disasterType = '轻微病害'; }

    // 3. Measure Filtering
    let candidates = REINFORCEMENT_MEASURES.filter(m => {
       if (damageLevel === 'A') return ['m1', 'nm1', 'nm4'].includes(m.id); 
       if (damageLevel === 'B') return ['m1', 'nm1', 'm5', 'nm5'].includes(m.id);
       if (damageLevel === 'C') return ['nm2', 'nm5', 'nm3', 'm3', 'm5'].includes(m.id);
       if (damageLevel === 'D') return ['nm2', 'm3', 'nm6', 'nm3', 'm5'].includes(m.id);
       return true;
    });

    // 4. TOPSIS Ranking
    const rankedMeasures = calculateTOPSIS(candidates, damageLevel);

    let finalMeasures = [];
    let estimatedCost = 0;
    let baseManHours = 0;

    // Strategy Selection
    const primary = rankedMeasures[0];
    
    // Calculate Base Man Hours (Regression Logic Simulation)
    // ManHours = Area * Difficulty * Coeff + Fixed
    const calcManHours = (m: ReinforcementMeasure, area: number) => {
        return (area * (m.difficultyIndex / 2) * 0.5) + 20; 
    };

    if (primary) {
        finalMeasures.push({
             ...primary, 
             score: primary.topsisScore * 100, // Display as %
             reason: `TOPSIS Score: ${(primary.topsisScore).toFixed(2)}. Best fit for ${damageLevel}.`
        });
        estimatedCost += input.disasterArea * primary.unitCostCNY;
        baseManHours += calcManHours(primary, input.disasterArea);

        // Combo Logic
        if ((damageLevel === 'C' || damageLevel === 'D') && rankedMeasures.length > 1) {
            const secondary = rankedMeasures.find(m => m.id !== primary.id && ['m3', 'm5', 'nm5'].includes(m.id));
            if (secondary) {
                 finalMeasures.push({
                     ...secondary,
                     score: secondary.topsisScore * 100,
                     reason: '组合增强方案',
                     isCombo: true,
                     comboDetails: '辅助加固'
                 });
                 estimatedCost += input.disasterArea * secondary.unitCostCNY * 0.4;
                 baseManHours += calcManHours(secondary, input.disasterArea) * 0.5;
            }
        }
    }

    // Dynamic Time Calculation
    const estimatedTime = calculateDynamicTime(baseManHours, personnelCount);

    const riskLevelMap: Record<string, 'Low'|'Medium'|'High'|'Critical'> = {
        'A': 'Low', 'B': 'Medium', 'C': 'High', 'D': 'Critical'
    };

    return {
      segmentId: input.id,
      segmentName: input.name,
      disasterType,
      riskLevel: riskLevelMap[damageLevel],
      damageLevel,
      recommendedMeasures: finalMeasures,
      estimatedCost,
      baseManHours,
      estimatedTime: parseFloat(estimatedTime.toFixed(1)),
      personnelCount,
      confidence: riskScore > 80 ? 0.95 : 0.85,
      factors: [
        { name: '降雨', value: input.rainfall },
        { name: '荷载', value: input.load * 10 },
        { name: '交互风险', value: geoScore * interactionFactor }, // Visualizing Interaction
        { name: '塌方比', value: input.collapseRatio },
      ],
      measureDetails: finalMeasures.map(m => ({
          measureId: m.id,
          measureName: m.name,
          area: input.disasterArea,
          cost: input.disasterArea * m.unitCostCNY,
          time: estimatedTime // simplified
      })),
      timeBreakdown: [
         { step: '现场勘察', time: estimatedTime * 0.1 },
         { step: '物资调配', time: estimatedTime * 0.2 },
         { step: '主体施工', time: estimatedTime * 0.6 },
         { step: '养护监测', time: estimatedTime * 0.1 },
      ]
    };
  };

  // Re-run analysis when personnel count changes
  useEffect(() => {
    if (projectResult) {
        runSimulation();
    }
  }, [personnelCount]);

  const runSimulation = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const results = segments.map(analyzeSegment);
      
      const totalCost = results.reduce((acc, r) => acc + r.estimatedCost, 0);
      // Assume parallel execution for total time
      const totalTime = Math.max(...results.map(r => r.estimatedTime));
      
      const summaryMap = new Map<string, MeasureUsage>();
      results.forEach(res => {
        res.measureDetails.forEach(det => {
          const existing = summaryMap.get(det.measureId);
          if (existing) {
            existing.area += det.area;
            existing.cost += det.cost;
            existing.time += det.time;
          } else {
            summaryMap.set(det.measureId, { ...det });
          }
        });
      });
      const projectMeasureSummary = Array.from(summaryMap.values());

      setProjectResult({
        totalTime,
        totalCost,
        criticalSegmentsCount: results.filter(r => r.riskLevel === 'High' || r.riskLevel === 'Critical').length,
        segmentResults: results,
        projectMeasureSummary
      });
      setIsCalculating(false);
      // Only set tab to summary if it's the first run
      if (!projectResult) setActiveResultTab('summary');
    }, 500); // Faster update for slider
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
      {/* LEFT: Segment List & Inputs */}
      <div className="lg:col-span-3 flex flex-col space-y-4 h-full overflow-hidden">
        {/* Segment Manager */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col max-h-[30%]">
          <div className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-bold text-gray-700 text-sm">路段管理 (Segments)</h3>
            <button onClick={addSegment} className="text-primary hover:text-blue-700 text-xs font-bold flex items-center">
              <span className="text-lg mr-1">+</span> Add
            </button>
          </div>
          <div className="overflow-y-auto p-2 space-y-2">
            {segments.map(seg => (
              <div 
                key={seg.id}
                onClick={() => setActiveSegmentId(seg.id)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  activeSegmentId === seg.id 
                  ? 'bg-blue-50 border-primary shadow-sm' 
                  : 'bg-white border-gray-100 hover:border-gray-300'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-sm text-gray-800">{seg.name}</div>
                    <div className="text-xs text-gray-500 mt-1">Area: {seg.disasterArea}m²</div>
                  </div>
                  <button 
                    onClick={(e) => removeSegment(seg.id, e)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Segment Input Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 overflow-y-auto">
          <div className="p-3 bg-blue-50 border-b border-blue-100">
            <h3 className="font-bold text-primary text-sm">参数配置: {activeSegment.name}</h3>
          </div>
          <div className="p-4 space-y-5 text-sm">
             {/* General Name */}
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">路段名称</label>
               <input type="text" className="w-full border rounded p-1.5 focus:ring-1 focus:ring-primary outline-none" value={activeSegment.name} onChange={e => updateSegment('name', e.target.value)} />
             </div>

             {/* Group 1: Basic Attributes */}
             <div className="space-y-3 pt-2 border-t border-gray-100">
               <h4 className="font-bold text-gray-700 text-xs flex items-center">
                  <span className="w-1 h-3 bg-gray-400 mr-2 rounded"></span>
                  基础属性 (Basic)
               </h4>
               <div className="grid grid-cols-2 gap-3">
                 <div>
                   <label className="block text-[10px] text-gray-400 uppercase mb-1">路基类型</label>
                   <select 
                     className="w-full border rounded p-1.5 text-xs bg-gray-50"
                     value={activeSegment.subgradeType}
                     onChange={e => updateSegment('subgradeType', e.target.value)}
                   >
                     <option value="fill">填方</option>
                     <option value="cut">挖方</option>
                     <option value="half">半填半挖</option>
                   </select>
                 </div>
                 <div>
                    <label className="block text-[10px] text-gray-400 uppercase mb-1">压实度 (%)</label>
                    <input type="number" className="w-full border rounded p-1.5 text-xs" value={activeSegment.compaction} onChange={e => updateSegment('compaction', parseFloat(e.target.value))} />
                 </div>
               </div>
               <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="block text-[10px] text-gray-400 uppercase mb-1">路基宽度 (m)</label>
                    <input type="number" className="w-full border rounded p-1.5 text-xs" value={activeSegment.width} onChange={e => updateSegment('width', parseFloat(e.target.value))} />
                 </div>
                 <div>
                    <label className="block text-[10px] text-gray-400 uppercase mb-1">路基高度 (m)</label>
                    <input type="number" className="w-full border rounded p-1.5 text-xs" value={activeSegment.height} onChange={e => updateSegment('height', parseFloat(e.target.value))} />
                 </div>
               </div>
             </div>

             {/* Group 3: Environment & Geology */}
             <div className="space-y-3 pt-2 border-t border-gray-100">
               <h4 className="font-bold text-secondary text-xs flex items-center">
                  <span className="w-1 h-3 bg-secondary mr-2 rounded"></span>
                  环境与地质工况 (Env & Geology)
               </h4>
               <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[10px] text-gray-400 uppercase mb-1">近3日降雨 (mm)</label>
                        <input type="number" className="w-full border rounded p-1.5 text-xs" value={activeSegment.rainfall} onChange={e => updateSegment('rainfall', parseFloat(e.target.value))} />
                    </div>
                    <div>
                        <label className="block text-[10px] text-gray-400 uppercase mb-1">地下水位 (m)</label>
                        <input type="number" className="w-full border rounded p-1.5 text-xs" value={activeSegment.groundWater} onChange={e => updateSegment('groundWater', parseFloat(e.target.value))} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                     <div>
                        <label className="block text-[10px] text-gray-400 uppercase mb-1">环境温度 (°C)</label>
                        <input type="number" className="w-full border rounded p-1.5 text-xs" value={activeSegment.temperature} onChange={e => updateSegment('temperature', parseFloat(e.target.value))} />
                     </div>
                     <div>
                        <label className="block text-[10px] text-gray-400 uppercase mb-1" title="单位: 万次 (100kN BZZ-100)">累积荷载 (万次)</label>
                        <input type="number" className="w-full border rounded p-1.5 text-xs" value={activeSegment.load} onChange={e => updateSegment('load', parseFloat(e.target.value))} />
                     </div>
                  </div>
                  <div>
                   <label className="block text-[10px] text-gray-400 uppercase mb-1">岩土类型 (Soil Type)</label>
                   <select 
                     className="w-full border rounded p-1.5 text-xs bg-gray-50"
                     value={activeSegment.rockType}
                     onChange={e => updateSegment('rockType', e.target.value)}
                   >
                     <option value="granite">花岗岩残积土 (Granite Soil)</option>
                     <option value="clay">黏性土 (Clay)</option>
                     <option value="soft_rock">红层软岩 (Soft Rock)</option>
                     <option value="sand">砂土 (Sand)</option>
                   </select>
                   <p className="text-[9px] text-gray-400 mt-0.5">* 影响水稳性与抗剪强度</p>
                 </div>
               </div>
             </div>

             {/* Group 4: Visual Factors (Enhanced with Toggle) */}
             <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex justify-between items-center">
                    <h4 className="font-bold text-accent text-xs flex items-center">
                        <span className="w-1 h-3 bg-accent mr-2 rounded"></span>
                        可视化病害特征 (Visual)
                    </h4>
                    <button 
                        onClick={() => setHasVisualInfo(!hasVisualInfo)}
                        className={`text-[10px] px-2 py-0.5 rounded border ${hasVisualInfo ? 'bg-accent text-white border-accent' : 'bg-gray-100 text-gray-400'}`}
                    >
                        {hasVisualInfo ? '已启用' : '未启用'}
                    </button>
                </div>
                
                {hasVisualInfo && (
                    <div className="space-y-2 animate-fade-in">
                        <div>
                            <label className="block text-[10px] text-gray-400 uppercase mb-1">灾毁面积 (m²)</label>
                            <input type="number" className="w-full border rounded p-1.5 text-xs font-bold text-gray-700" value={activeSegment.disasterArea} onChange={e => updateSegment('disasterArea', parseFloat(e.target.value))} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[10px] text-gray-400 uppercase mb-1">裂缝宽度 (cm)</label>
                                <input type="number" step="0.1" className="w-full border rounded p-1.5 text-xs" value={activeSegment.crackWidth} onChange={e => updateSegment('crackWidth', parseFloat(e.target.value))} />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 uppercase mb-1">裂缝密度 (m/m²)</label>
                                <input type="number" step="0.1" className="w-full border rounded p-1.5 text-xs" value={activeSegment.crackDensity} onChange={e => updateSegment('crackDensity', parseFloat(e.target.value))} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[10px] text-gray-400 uppercase mb-1">垮塌占比 (%)</label>
                                <input type="number" step="1" className="w-full border rounded p-1.5 text-xs" value={activeSegment.collapseRatio} onChange={e => updateSegment('collapseRatio', parseFloat(e.target.value))} />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 uppercase mb-1">沉降等级</label>
                                <select 
                                    className="w-full border rounded p-1.5 text-xs bg-white"
                                    value={activeSegment.settlementLevel}
                                    onChange={e => updateSegment('settlementLevel', e.target.value)}
                                >
                                    <option value="light">轻微</option>
                                    <option value="medium">中等</option>
                                    <option value="heavy">严重</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}
             </div>

          </div>
          <div className="p-4 border-t bg-gray-50 sticky bottom-0">
             <button 
              onClick={runSimulation}
              disabled={isCalculating}
              className="w-full bg-primary hover:bg-blue-700 text-white font-bold py-2 rounded-lg shadow-lg transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center text-sm"
            >
              {isCalculating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  智能运算中...
                </>
              ) : '运行高精度分析 (Precision Analysis)'}
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT: Visualization & Results */}
      <div className="lg:col-span-9 flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Results Header Tabs */}
        <div className="flex bg-gray-50 border-b border-gray-200 overflow-x-auto">
           <button 
             onClick={() => setActiveResultTab('summary')}
             className={`px-6 py-3 text-sm font-bold border-r whitespace-nowrap ${activeResultTab === 'summary' ? 'bg-white text-primary border-t-2 border-t-primary' : 'text-gray-500 hover:bg-gray-100'}`}
           >
             项目总览 (Summary)
           </button>
           {projectResult?.segmentResults.map(res => (
             <button
               key={res.segmentId}
               onClick={() => setActiveResultTab(res.segmentId)}
               className={`px-4 py-3 text-sm font-medium border-r flex items-center space-x-2 whitespace-nowrap ${activeResultTab === res.segmentId ? 'bg-white text-blue-600 border-t-2 border-t-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
             >
               <span>{res.segmentName}</span>
               {res.riskLevel === 'Critical' ? <span className="w-2 h-2 rounded-full bg-red-600"></span> : 
                res.riskLevel === 'High' ? <span className="w-2 h-2 rounded-full bg-red-400"></span> : null}
             </button>
           ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
          {!projectResult ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <div className="text-4xl mb-4">📊</div>
              <p>请在左侧配置路段参数并点击运行分析</p>
              <p className="text-xs mt-2 text-gray-300">系统已升级至最新灾毁评估标准 (2025版)</p>
            </div>
          ) : (
            <>
              {activeResultTab === 'summary' ? (
                <div className="space-y-6 animate-fade-in">
                  {/* Dashboard Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <div className="text-sm text-gray-500 mb-1">总抢修预估成本</div>
                      <div className="text-3xl font-bold text-gray-800">¥{(projectResult.totalCost / 10000).toFixed(2)} <span className="text-sm font-normal">万</span></div>
                      <div className="text-xs text-green-600 mt-2 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                        含新材料应用成本
                      </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <div className="text-sm text-gray-500 mb-1">预计项目工期 (并行)</div>
                      <div className="text-3xl font-bold text-blue-600">{projectResult.totalTime} <span className="text-sm font-normal">小时</span></div>
                      <div className="text-xs text-gray-400 mt-2">基于 {personnelCount} 人抢修团队</div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <div className="text-sm text-gray-500 mb-1">高危/损毁路段</div>
                      <div className="text-3xl font-bold text-red-500">{projectResult.criticalSegmentsCount} <span className="text-sm font-normal">/ {segments.length}</span></div>
                      <div className="text-xs text-red-400 mt-2">等级 C-D</div>
                    </div>
                  </div>

                  {/* Resource Adjuster */}
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                      <div className="flex-shrink-0">
                          <span className="font-bold text-gray-700">抢修人力配置:</span>
                      </div>
                      <div className="flex-1">
                          <input 
                             type="range" min="5" max="100" step="5"
                             value={personnelCount}
                             onChange={(e) => setPersonnelCount(parseInt(e.target.value))}
                             className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          />
                      </div>
                      <div className="w-16 font-mono text-blue-600 font-bold">{personnelCount} 人</div>
                      <div className="text-xs text-gray-400">
                          (影响工期预测)
                      </div>
                  </div>

                  {/* Project Breakdown */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Measure Cost Breakdown */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[300px]">
                      <h4 className="font-bold text-gray-700 mb-4 border-b pb-2">加固措施明细 (Measures Breakdown)</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-50 text-left text-gray-500">
                              <th className="p-2 rounded-l">措施名称</th>
                              <th className="p-2">覆盖面积</th>
                              <th className="p-2 text-right">预估工时</th>
                              <th className="p-2 text-right rounded-r">预估成本</th>
                            </tr>
                          </thead>
                          <tbody>
                            {projectResult.projectMeasureSummary.map((m, i) => (
                              <tr key={i} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                                <td className="p-2 font-medium text-gray-700">{m.measureName}</td>
                                <td className="p-2 text-gray-500">{m.area.toFixed(0)} m²</td>
                                <td className="p-2 text-right font-mono text-blue-600">{m.time.toFixed(1)} h</td>
                                <td className="p-2 text-right font-mono text-primary">¥{m.cost.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Segment Chart */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[300px]">
                      <h4 className="font-bold text-gray-700 mb-4 border-b pb-2">路段工期对比 (Time by Segment)</h4>
                       <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={projectResult.segmentResults} layout="vertical" margin={{top: 5, right: 30, left: 40, bottom: 5}}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                          <XAxis type="number" hide />
                          <YAxis dataKey="segmentName" type="category" width={100} tick={{fontSize: 10}} />
                          <Tooltip formatter={(value) => [`${value} h`, 'Estimated Time']} />
                          <Bar dataKey="estimatedTime" fill="#82ca9d" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              ) : (
                // Detailed Segment View
                (() => {
                  const res = projectResult.segmentResults.find(r => r.segmentId === activeResultTab);
                  if (!res) return null;
                  return (
                    <div className="space-y-6 animate-fade-in">
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                         <div className="flex justify-between items-start mb-4">
                            <h4 className="font-bold text-lg flex items-center">
                                <span className="w-2 h-6 bg-accent rounded-full mr-3"></span>
                                {res.disasterType} 
                                <span className={`ml-3 text-xs px-2 py-1 rounded text-white ${['High','Critical'].includes(res.riskLevel) ? 'bg-red-500' : 'bg-yellow-500'}`}>Level {res.damageLevel}</span>
                            </h4>
                            <div className="text-right text-xs text-gray-400">
                                置信度: {(res.confidence * 100).toFixed(0)}%
                            </div>
                         </div>
                         
                         {/* 3D Simulation Grid */}
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            {/* Window 1: Disaster Context */}
                            <div className="h-[400px]">
                              <h5 className="font-bold text-xs text-gray-500 uppercase mb-2">灾损演化模拟 (Disaster Context)</h5>
                              <DisasterSimulation 
                                  width={segments.find(s => s.id === res.segmentId)?.width || 20}
                                  height={segments.find(s => s.id === res.segmentId)?.height || 6}
                                  disasterType={res.disasterType}
                                  subgradeType={segments.find(s => s.id === res.segmentId)?.subgradeType || 'fill'}
                                  severity={res.confidence}
                                  measures={[]} 
                                  initialMode="disaster"
                               />
                            </div>

                            {/* Windows for Repairs */}
                            {res.recommendedMeasures.map((measure, idx) => (
                              <div key={idx} className="h-[400px]">
                                <h5 className="font-bold text-xs text-gray-500 uppercase mb-2">加固措施模拟: {measure.name}</h5>
                                <DisasterSimulation 
                                    width={segments.find(s => s.id === res.segmentId)?.width || 20}
                                    height={segments.find(s => s.id === res.segmentId)?.height || 6}
                                    disasterType={res.disasterType}
                                    subgradeType={segments.find(s => s.id === res.segmentId)?.subgradeType || 'fill'}
                                    severity={res.confidence}
                                    measures={[measure]} 
                                    initialMode="repair"
                                 />
                              </div>
                            ))}
                         </div>

                         <div className="border-t pt-4">
                           <h5 className="font-bold text-gray-700 mb-3">加固方案详情 (Optimization by TOPSIS)</h5>
                           <div className="space-y-3">
                             {res.recommendedMeasures.map((m, idx) => (
                               <div key={idx} className={`flex justify-between items-center p-3 rounded-lg border ${m.isCombo ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                                 <div>
                                   <div className="font-bold text-gray-800 flex items-center">
                                     {m.name}
                                     <span className="ml-2 text-[10px] bg-purple-100 text-purple-800 px-1.5 rounded">
                                        TOPSIS: {(m.topsisScore * 100).toFixed(1)}
                                     </span>
                                     {m.isCombo && <span className="ml-2 text-[10px] bg-green-200 text-green-800 px-1.5 rounded">组合策略</span>}
                                   </div>
                                   <div className="text-xs text-gray-500 mt-0.5">{m.reason} {m.comboDetails && `- ${m.comboDetails}`}</div>
                                 </div>
                                 <div className="text-right">
                                   <div className="font-mono font-bold text-gray-700">¥{m.unitCostCNY}/m²</div>
                                 </div>
                               </div>
                             ))}
                           </div>
                           <div className="mt-4 flex justify-between items-center bg-gray-100 p-3 rounded-lg">
                             <span className="text-sm font-bold text-gray-600">本路段预估总造价:</span>
                             <span className="text-xl font-bold text-primary">¥{res.estimatedCost.toLocaleString()}</span>
                           </div>
                         </div>
                      </div>
                    </div>
                  );
                })()
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartDecisionModel;