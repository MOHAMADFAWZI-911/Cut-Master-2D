import React, { useState, useEffect, useRef } from 'react';
import { Trash2, Plus, Layout, Calculator, ArrowUp, ArrowDown, ArrowUpDown, RotateCw } from 'lucide-react';

// --- ALGORITHM: MaxRects (Maximal Rectangles) ---

class MaxRectsPacker {
  constructor(width, height) {
    this.binWidth = width;
    this.binHeight = height;
    this.freeRectangles = [{ x: 0, y: 0, w: width, h: height }];
    this.usedRectangles = [];
  }

  fit(blocks, sort = true, allowRotation = true) {
    // If auto-sort is enabled, we sort by area (descending) to improve packing efficiency.
    if (sort) {
      blocks.sort((a, b) => (b.w * b.h) - (a.w * a.h));
    }

    for (let i = 0; i < blocks.length; i++) {
      let block = blocks[i];
      // Pass the rotation preference to the finder
      let bestNode = this.findBestNode(block.w, block.h, allowRotation);

      if (bestNode.score === Number.MAX_VALUE) {
        block.fit = null;
      } else {
        block.fit = this.placeRect(bestNode);
        block.rotated = bestNode.rotated;
      }
    }
  }

  findBestNode(w, h, allowRotation) {
    let bestNode = { score: Number.MAX_VALUE, x: 0, y: 0, rotated: false };

    for (let i = 0; i < this.freeRectangles.length; i++) {
      let free = this.freeRectangles[i];

      // 1. Try normal orientation
      if (free.w >= w && free.h >= h) {
        let leftoverHoriz = Math.abs(free.w - w);
        let leftoverVert = Math.abs(free.h - h);
        let shortSideFit = Math.min(leftoverHoriz, leftoverVert);
        let score = shortSideFit;

        if (score < bestNode.score) {
          bestNode = { x: free.x, y: free.y, w: w, h: h, score, rotated: false };
        }
      }

      // 2. Try rotated orientation (Only if allowed)
      if (allowRotation && free.w >= h && free.h >= w) {
        let leftoverHoriz = Math.abs(free.w - h);
        let leftoverVert = Math.abs(free.h - w);
        let shortSideFit = Math.min(leftoverHoriz, leftoverVert);
        let score = shortSideFit;

        if (score < bestNode.score) {
          bestNode = { x: free.x, y: free.y, w: h, h: w, score, rotated: true };
        }
      }
    }
    return bestNode;
  }

  placeRect(node) {
    let numRectanglesToProcess = this.freeRectangles.length;
    for (let i = 0; i < numRectanglesToProcess; i++) {
      if (this.splitFreeNode(this.freeRectangles[i], node)) {
        this.freeRectangles.splice(i, 1);
        i--;
        numRectanglesToProcess--;
      }
    }
    this.pruneFreeList();
    this.usedRectangles.push(node);
    return node;
  }

  splitFreeNode(freeNode, usedNode) {
    if (usedNode.x >= freeNode.x + freeNode.w || usedNode.x + usedNode.w <= freeNode.x ||
        usedNode.y >= freeNode.y + freeNode.h || usedNode.y + usedNode.h <= freeNode.y) {
      return false;
    }

    if (usedNode.x < freeNode.x + freeNode.w && usedNode.x + usedNode.w > freeNode.x) {
      if (usedNode.y > freeNode.y && usedNode.y < freeNode.y + freeNode.h) {
        let newNode = { ...freeNode };
        newNode.h = usedNode.y - newNode.y;
        this.freeRectangles.push(newNode);
      }
      if (usedNode.y + usedNode.h < freeNode.y + freeNode.h) {
        let newNode = { ...freeNode };
        newNode.y = usedNode.y + usedNode.h;
        newNode.h = freeNode.y + freeNode.h - (usedNode.y + usedNode.h);
        this.freeRectangles.push(newNode);
      }
    }

    if (usedNode.y < freeNode.y + freeNode.h && usedNode.y + usedNode.h > freeNode.y) {
      if (usedNode.x > freeNode.x && usedNode.x < freeNode.x + freeNode.w) {
        let newNode = { ...freeNode };
        newNode.w = usedNode.x - newNode.x;
        this.freeRectangles.push(newNode);
      }
      if (usedNode.x + usedNode.w < freeNode.x + freeNode.w) {
        let newNode = { ...freeNode };
        newNode.x = usedNode.x + usedNode.w;
        newNode.w = freeNode.x + freeNode.w - (usedNode.x + usedNode.w);
        this.freeRectangles.push(newNode);
      }
    }
    return true;
  }

  pruneFreeList() {
    for (let i = 0; i < this.freeRectangles.length; i++) {
      for (let j = i + 1; j < this.freeRectangles.length; j++) {
        if (this.isContained(this.freeRectangles[i], this.freeRectangles[j])) {
          this.freeRectangles.splice(i, 1);
          i--;
          break;
        }
        if (this.isContained(this.freeRectangles[j], this.freeRectangles[i])) {
          this.freeRectangles.splice(j, 1);
          j--;
        }
      }
    }
  }

  isContained(a, b) {
    return a.x >= b.x && a.y >= b.y && 
           a.x + a.w <= b.x + b.w && 
           a.y + a.h <= b.y + b.h;
  }
}


// --- COMPONENT: Main App ---

export default function App() {
  // State for Master Sheet
  // Updated default to 122 x 244
  const [binWidth, setBinWidth] = useState(122);
  const [binHeight, setBinHeight] = useState(244);

  // Configuration
  const [autoSort, setAutoSort] = useState(true); 
  const [allowRotation, setAllowRotation] = useState(true); 

  const initialColor = '#ef4444'; 
  const colorPalette = [initialColor, '#34d399', '#60a5fa', '#fbbf24', '#a78bfa', '#f472b6'];

  // State for Items to cut
  const [items, setItems] = useState([
    { id: 1, w: 20, h: 100, qty: 1, color: initialColor },
  ]);

  const [newItemW, setNewItemW] = useState('');
  const [newItemH, setNewItemH] = useState('');
  const [newItemQty, setNewItemQty] = useState(1);

  // Calculation Results
  const [packedBlocks, setPackedBlocks] = useState([]);
  const [unusedAreas, setUnusedAreas] = useState([]); 
  const [stats, setStats] = useState({ efficiency: 0, usedArea: 0, totalArea: 0, itemsPlaced: 0, itemsTotal: 0 });


  // --- LOGIC: Run the packer ---
  const runOptimization = () => {
    const packer = new MaxRectsPacker(binWidth, binHeight);
    
    let allBlocks = [];
    items.forEach(item => {
      for (let i = 0; i < item.qty; i++) {
        allBlocks.push({
          w: item.w,
          h: item.h,
          color: item.color,
          originalId: item.id,
          index: i
        });
      }
    });

    // Pass both sort and rotation preferences
    packer.fit(allBlocks, autoSort, allowRotation);

    const fitted = allBlocks.filter(b => b.fit);
    setPackedBlocks(fitted);
    setUnusedAreas(packer.freeRectangles);

    const totalArea = binWidth * binHeight;
    const usedArea = fitted.reduce((acc, block) => acc + (block.w * block.h), 0);
    
    setStats({
      efficiency: totalArea > 0 ? ((usedArea / totalArea) * 100).toFixed(1) : 0,
      usedArea,
      totalArea,
      itemsPlaced: fitted.length,
      itemsTotal: allBlocks.length
    });
  };

  useEffect(() => {
    runOptimization();
  }, [binWidth, binHeight, items, autoSort, allowRotation]);

  // --- HANDLERS ---

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemW || !newItemH) return;

    const newItem = {
      id: Date.now(),
      w: parseInt(newItemW),
      h: parseInt(newItemH),
      qty: parseInt(newItemQty),
      color: colorPalette[items.length % colorPalette.length] 
    };

    setItems([...items, newItem]);
    setNewItemQty(1); 
  };

  const handleRemoveItem = (id) => {
    setItems(items.filter(i => i.id !== id));
  };

  const moveItem = (index, direction) => {
    const newItems = [...items];
    if (direction === 'up' && index > 0) {
      [newItems[index], newItems[index - 1]] = [newItems[index - 1], newItems[index]];
    } else if (direction === 'down' && index < newItems.length - 1) {
      [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    }
    setItems(newItems);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 font-sans text-slate-800">
      <header className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-3">
        <Layout className="text-blue-600" size={28} />
        <div>
          <h1 className="text-xl font-bold text-slate-900">Optimal Rectangle Divider</h1>
          <p className="text-sm text-slate-500">Automatic 2D nesting for cutting layouts</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: CONTROLS */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* 1. Master Sheet Input */}
          <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Layout size={18} /> Master Area Dimensions
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Width</label>
                <input 
                  type="number" 
                  value={binWidth} 
                  onChange={(e) => setBinWidth(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Height</label>
                <input 
                  type="number" 
                  value={binHeight} 
                  onChange={(e) => setBinHeight(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Items Input */}
          <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex flex-col gap-3 mb-4">
               <h2 className="font-semibold flex items-center gap-2">
                <Plus size={18} /> Add Small Parts
              </h2>
              
              <div className="flex gap-2 flex-wrap">
                {/* Sorting Toggle */}
                <button 
                  onClick={() => setAutoSort(!autoSort)}
                  className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors ${
                      autoSort ? 'bg-blue-100 text-blue-700 font-medium' : 'bg-slate-100 text-slate-500'
                  }`}
                  title="Sort items by size (Best for efficiency)"
                >
                  <ArrowUpDown size={12} />
                  {autoSort ? "Auto Sort" : "Manual Order"}
                </button>

                {/* Rotation Toggle */}
                <button 
                  onClick={() => setAllowRotation(!allowRotation)}
                  className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors ${
                      allowRotation ? 'bg-blue-100 text-blue-700 font-medium' : 'bg-slate-100 text-slate-500'
                  }`}
                  title="Allow items to be rotated to fit better"
                >
                  <RotateCw size={12} />
                  {allowRotation ? "Rotation On" : "Rotation Off"}
                </button>
              </div>
            </div>
            
            <form onSubmit={handleAddItem} className="grid grid-cols-3 gap-3 mb-6">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">W</label>
                <input 
                  type="number" 
                  placeholder="Width"
                  value={newItemW}
                  onChange={(e) => setNewItemW(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">H</label>
                <input 
                  type="number" 
                  placeholder="Height"
                  value={newItemH}
                  onChange={(e) => setNewItemH(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Qty</label>
                <input 
                  type="number" 
                  value={newItemQty}
                  onChange={(e) => setNewItemQty(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  min="1"
                />
              </div>
              <button 
                type="submit"
                className="col-span-3 mt-2 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex justify-center items-center gap-2"
              >
                <Plus size={16} /> Add Part
              </button>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {items.length === 0 && <p className="text-center text-slate-400 text-sm italic">No parts added yet.</p>}
              {items.map((item, index) => (
                <div key={item.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="font-mono text-sm font-medium">
                      {item.w} x {item.h}
                    </span>
                    <span className="text-xs bg-slate-200 px-2 py-0.5 rounded-full text-slate-600">
                      x{item.qty}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {/* Reordering Buttons */}
                    <div className="flex flex-col mr-2">
                        <button 
                            onClick={() => moveItem(index, 'up')} 
                            disabled={index === 0}
                            className="text-slate-300 hover:text-blue-500 disabled:opacity-0 transition-colors p-0.5"
                        >
                            <ArrowUp size={14} />
                        </button>
                        <button 
                            onClick={() => moveItem(index, 'down')}
                            disabled={index === items.length - 1}
                            className="text-slate-300 hover:text-blue-500 disabled:opacity-0 transition-colors p-0.5"
                        >
                            <ArrowDown size={14} />
                        </button>
                    </div>

                    <button 
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    >
                        <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
          
          {/* 3. Statistics */}
          <section className="bg-blue-50 p-5 rounded-xl border border-blue-100 text-blue-900">
            <h2 className="font-semibold mb-3 flex items-center gap-2">
              <Calculator size={18} /> Results
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-blue-400 uppercase text-xs font-bold">Efficiency</p>
                <p className="text-2xl font-bold">{stats.efficiency}%</p>
              </div>
              <div>
                <p className="text-blue-400 uppercase text-xs font-bold">Placed</p>
                <p className="text-2xl font-bold">{stats.itemsPlaced} / {stats.itemsTotal}</p>
              </div>
              <div className="col-span-2">
                <div className="w-full bg-blue-200 rounded-full h-2.5 mt-1">
                  <div 
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                    style={{ width: `${stats.efficiency}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </section>

        </div>

        {/* RIGHT COLUMN: VISUALIZATION */}
        <div className="lg:col-span-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-4">
              <h2 className="font-bold text-lg">Layout Diagram</h2>
              <div className="text-xs text-slate-400 bg-slate-50 px-3 py-1 rounded border border-slate-100">
                Displaying {binWidth} x {binHeight}
              </div>
            </div>
            
            <div className="flex-grow bg-slate-100 rounded-lg border-2 border-slate-200 border-dashed p-4 flex items-center justify-center relative overflow-x-auto overflow-y-auto">
              
              {/* The SVG Drawing Area */}
              {binWidth > 0 && binHeight > 0 ? (
                <svg 
                  viewBox={`0 0 ${binWidth} ${binHeight}`} 
                  className="shadow-lg bg-white"
                  style={{ 
                    width: '100%', 
                    height: 'auto',
                    minWidth: '300px', 
                    minHeight: '300px', 
                    aspectRatio: `${binWidth} / ${binHeight}` 
                  }}
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* Background (Master Area) */}
                  <rect x="0" y="0" width={binWidth} height={binHeight} fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" />
                  
                  {/* Placed Items */}
                  {packedBlocks.map((block, idx) => {
                    // Use ACTUAL Item dimensions (swapped if rotated)
                    const drawW = block.rotated ? block.h : block.w;
                    const drawH = block.rotated ? block.w : block.h;

                    // Determine font size relative to box, but keep it small
                    const minDim = Math.min(drawW, drawH);
                    // Scale text down if box is tiny, otherwise cap at 10px
                    const fontSize = Math.min(minDim / 2.5, 10); 
                    const showText = minDim > 10;

                    return (
                      <g key={`${block.originalId}-${idx}`}>
                        <rect
                          x={block.fit.x}
                          y={block.fit.y}
                          width={drawW} 
                          height={drawH}
                          fill={block.color}
                          fillOpacity="0.9"
                          stroke="#ffffff"
                          strokeWidth="1"
                        />
                        
                        {/* Center Icon for Rotation */}
                        {block.rotated && showText && (
                           <text
                            x={block.fit.x + drawW / 2}
                            y={block.fit.y + drawH / 2}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill="rgba(0,0,0,0.4)"
                            fontSize={fontSize + 2}
                            style={{ pointerEvents: 'none' }}
                          >
                            ↻
                          </text>
                        )}

                        {/* Width Dimension (Bottom Edge) */}
                        {showText && (
                          <text
                            x={block.fit.x + drawW / 2}
                            y={block.fit.y + drawH - 2} // 2px padding from bottom
                            textAnchor="middle"
                            fill="rgba(0,0,0,0.8)"
                            fontSize={fontSize}
                            fontWeight="bold"
                            style={{ pointerEvents: 'none' }}
                          >
                            {Math.round(drawW)}
                          </text>
                        )}

                        {/* Height Dimension (Right Edge, Rotated) */}
                        {showText && (
                          <text
                            x={block.fit.x + drawW - 2} // 2px padding from right
                            y={block.fit.y + drawH / 2}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            transform={`rotate(-90, ${block.fit.x + drawW - 2}, ${block.fit.y + drawH / 2})`}
                            fill="rgba(0,0,0,0.8)"
                            fontSize={fontSize}
                            fontWeight="bold"
                            style={{ pointerEvents: 'none' }}
                          >
                            {Math.round(drawH)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <div className="text-slate-400">Enter valid dimensions</div>
              )}

            </div>
            
            <div className="mt-4 text-xs text-slate-500 flex justify-between">
              <span>* {autoSort ? 'Auto-Sorting' : 'Manual Order'} | {allowRotation ? 'Rotation Allowed' : 'Rotation Disabled'}</span>
              <span>Note: ↻ symbol indicates the piece was rotated.</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}