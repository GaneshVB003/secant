import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createChart } from 'lightweight-charts';
import { fabric } from 'fabric';
import Draggable from 'react-draggable';
import { v4 as uuidv4 } from 'uuid';
import './TradingSimulator.css';

const TradingSimulator = () => {
  // Chart state
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const candlestickSeriesRef = useRef(null);
  
  // Drawing canvas state
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  
  // Trading state
  const [balance, setBalance] = useState(10000);
  const [equity, setEquity] = useState(10000);
  const [positions, setPositions] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(2650.00);
  const [lotSize, setLotSize] = useState(0.01);
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  
  // Drawing tools state
  const [selectedTool, setSelectedTool] = useState('select');
  const [selectedColor, setSelectedColor] = useState('#ff0000');
  const [lineWidth, setLineWidth] = useState(2);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiText, setEmojiText] = useState('');
  
  // Market data simulation
  const generateCandleData = useCallback(() => {
    const data = [];
    let price = 2650;
    let time = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).getTime() / 1000;
    
    for (let i = 0; i < 500; i++) {
      const volatility = 5 + Math.random() * 10;
      const open = price;
      const close = price + (Math.random() - 0.5) * volatility;
      const high = Math.max(open, close) + Math.random() * 3;
      const low = Math.min(open, close) - Math.random() * 3;
      
      data.push({
        time: time + i * 3600,
        open,
        high,
        low,
        close,
      });
      
      price = close;
    }
    
    return data;
  }, []);
  
  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;
    
    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 600,
      layout: {
        background: { color: '#1a1a2e' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: '#2B2B43' },
        horzLines: { color: '#2B2B43' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#2B2B43',
      },
      timeScale: {
        borderColor: '#2B2B43',
        timeVisible: true,
        secondsVisible: false,
      },
    });
    
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });
    
    const candleData = generateCandleData();
    candlestickSeries.setData(candleData);
    
    chartRef.current = chart;
    candlestickSeriesRef.current = candlestickSeries;
    
    // Update current price
    const lastCandle = candleData[candleData.length - 1];
    setCurrentPrice(lastCandle.close);
    
    // Handle resize
    const handleResize = () => {
      chart.applyOptions({
        width: chartContainerRef.current.clientWidth,
      });
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [generateCandleData]);
  
  // Initialize fabric canvas for drawing
  useEffect(() => {
    if (!canvasRef.current) return;
    
    const canvas = new fabric.Canvas('drawing-canvas', {
      isDrawingMode: false,
      width: chartContainerRef.current?.clientWidth || 800,
      height: 600,
      backgroundColor: 'transparent',
    });
    
    fabricCanvasRef.current = canvas;
    
    return () => {
      canvas.dispose();
    };
  }, []);
  
  // Simulate live price updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPrice(prev => {
        const change = (Math.random() - 0.5) * 0.5;
        const newPrice = prev + change;
        
        // Update equity based on positions
        const positionProfit = positions.reduce((total, pos) => {
          const priceDiff = newPrice - pos.entryPrice;
          const profit = pos.type === 'buy' ? priceDiff : -priceDiff;
          return total + profit * pos.lotSize * 100;
        }, 0);
        
        setEquity(balance + positionProfit);
        
        return newPrice;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [balance, positions]);
  
  // Drawing tool functions
  const addLine = () => {
    if (!fabricCanvasRef.current) return;
    
    fabricCanvasRef.current.isDrawingMode = true;
    fabricCanvasRef.current.freeDrawingBrush = new fabric.PencilBrush(fabricCanvasRef.current);
    fabricCanvasRef.current.freeDrawingBrush.width = lineWidth;
    fabricCanvasRef.current.freeDrawingBrush.color = selectedColor;
    setSelectedTool('line');
  };
  
  const addRectangle = () => {
    if (!fabricCanvasRef.current) return;
    
    const rect = new fabric.Rect({
      left: 100,
      top: 100,
      fill: 'transparent',
      stroke: selectedColor,
      strokeWidth: lineWidth,
      width: 100,
      height: 100,
      objectCaching: false,
    });
    
    fabricCanvasRef.current.add(rect);
    fabricCanvasRef.current.setActiveObject(rect);
    setSelectedTool('rectangle');
  };
  
  const addCircle = () => {
    if (!fabricCanvasRef.current) return;
    
    const circle = new fabric.Circle({
      left: 150,
      top: 150,
      fill: 'transparent',
      stroke: selectedColor,
      strokeWidth: lineWidth,
      radius: 50,
      objectCaching: false,
    });
    
    fabricCanvasRef.current.add(circle);
    fabricCanvasRef.current.setActiveObject(circle);
    setSelectedTool('circle');
  };
  
  const addArrow = () => {
    if (!fabricCanvasRef.current) return;
    
    const arrow = new fabric.Path('M 0 0 L 100 0 L 90 -10 M 100 0 L 90 10', {
      left: 100,
      top: 100,
      stroke: selectedColor,
      strokeWidth: lineWidth,
      fill: false,
      objectCaching: false,
    });
    
    fabricCanvasRef.current.add(arrow);
    fabricCanvasRef.current.setActiveObject(arrow);
    setSelectedTool('arrow');
  };
  
  const addText = () => {
    if (!fabricCanvasRef.current) return;
    
    const text = new fabric.IText('Text', {
      left: 100,
      top: 100,
      fontFamily: 'Arial',
      fill: selectedColor,
      fontSize: 20,
    });
    
    fabricCanvasRef.current.add(text);
    fabricCanvasRef.current.setActiveObject(text);
    setSelectedTool('text');
  };
  
  const addEmoji = (emoji) => {
    if (!fabricCanvasRef.current) return;
    
    const text = new fabric.Text(emoji, {
      left: 100,
      top: 100,
      fontSize: 30,
    });
    
    fabricCanvasRef.current.add(text);
    fabricCanvasRef.current.setActiveObject(text);
    setShowEmojiPicker(false);
  };
  
  const deleteSelected = () => {
    if (!fabricCanvasRef.current) return;
    
    const activeObjects = fabricCanvasRef.current.getActiveObjects();
    if (activeObjects.length) {
      fabricCanvasRef.current.discardActiveObject();
      activeObjects.forEach(obj => {
        fabricCanvasRef.current.remove(obj);
      });
    }
  };
  
  const clearAllDrawings = () => {
    if (!fabricCanvasRef.current) return;
    fabricCanvasRef.current.clear();
    fabricCanvasRef.current.backgroundColor = 'transparent';
  };
  
  const toggleDrawingMode = () => {
    if (!fabricCanvasRef.current) return;
    fabricCanvasRef.current.isDrawingMode = !fabricCanvasRef.current.isDrawingMode;
    setSelectedTool(fabricCanvasRef.current.isDrawingMode ? 'pencil' : 'select');
  };
  
  // Trading functions
  const openPosition = (type) => {
    const newPosition = {
      id: uuidv4(),
      type,
      entryPrice: currentPrice,
      lotSize: parseFloat(lotSize),
      stopLoss: stopLoss ? parseFloat(stopLoss) : null,
      takeProfit: takeProfit ? parseFloat(takeProfit) : null,
      timestamp: new Date(),
    };
    
    setPositions([...positions, newPosition]);
  };
  
  const closePosition = (id) => {
    const position = positions.find(p => p.id === id);
    if (!position) return;
    
    const priceDiff = currentPrice - position.entryPrice;
    const profit = position.type === 'buy' ? priceDiff : -priceDiff;
    const profitAmount = profit * position.lotSize * 100;
    
    setBalance(prev => prev + profitAmount);
    setPositions(positions.filter(p => p.id !== id));
  };
  
  const closeAllPositions = () => {
    positions.forEach(position => {
      const priceDiff = currentPrice - position.entryPrice;
      const profit = position.type === 'buy' ? priceDiff : -priceDiff;
      const profitAmount = profit * position.lotSize * 100;
      setBalance(prev => prev + profitAmount);
    });
    setPositions([]);
  };
  
  const emojis = ['📈', '📉', '💰', '🎯', '⚠️', '✅', '❌', '🔥', '💎', '🚀', '📊', '📝'];
  
  return (
    <div className="trading-simulator">
      {/* Header */}
      <header className="header">
        <h1>📊 XAU/USD Trading Simulator</h1>
        <div className="account-info">
          <div className="info-item">
            <span>Balance:</span>
            <span className={balance >= 10000 ? 'profit' : 'loss'}>${balance.toFixed(2)}</span>
          </div>
          <div className="info-item">
            <span>Equity:</span>
            <span className={equity >= balance ? 'profit' : 'loss'}>${equity.toFixed(2)}</span>
          </div>
          <div className="info-item">
            <span>Current Price:</span>
            <span>{currentPrice.toFixed(2)}</span>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <div className="main-content">
        {/* Chart Area */}
        <div className="chart-section">
          <div ref={chartContainerRef} className="chart-container" />
          <canvas ref={canvasRef} id="drawing-canvas" className="drawing-canvas" />
        </div>
        
        {/* Controls Panel */}
        <div className="controls-panel">
          {/* Drawing Tools */}
          <div className="tool-section">
            <h3>🎨 Drawing Tools</h3>
            <div className="tools-grid">
              <button 
                onClick={toggleDrawingMode} 
                className={`tool-btn ${selectedTool === 'pencil' ? 'active' : ''}`}
                title="Free Draw"
              >
                ✏️
              </button>
              <button 
                onClick={addLine} 
                className={`tool-btn ${selectedTool === 'line' ? 'active' : ''}`}
                title="Line"
              >
                📏
              </button>
              <button onClick={addRectangle} className="tool-btn" title="Rectangle">
                ⬜
              </button>
              <button onClick={addCircle} className="tool-btn" title="Circle">
                ⭕
              </button>
              <button onClick={addArrow} className="tool-btn" title="Arrow">
                ➡️
              </button>
              <button onClick={addText} className="tool-btn" title="Text">
                📝
              </button>
              <button 
                onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
                className="tool-btn"
                title="Emoji"
              >
                😀
              </button>
            </div>
            
            {showEmojiPicker && (
              <div className="emoji-picker">
                {emojis.map(emoji => (
                  <button 
                    key={emoji} 
                    onClick={() => addEmoji(emoji)}
                    className="emoji-btn"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
            
            <div className="tool-options">
              <label>
                Color:
                <input 
                  type="color" 
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                />
              </label>
              <label>
                Width:
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={lineWidth}
                  onChange={(e) => setLineWidth(parseInt(e.target.value))}
                />
              </label>
              <button onClick={deleteSelected} className="action-btn delete">
                🗑️ Delete Selected
              </button>
              <button onClick={clearAllDrawings} className="action-btn clear">
                🧹 Clear All
              </button>
            </div>
          </div>
          
          {/* Trading Controls */}
          <div className="tool-section">
            <h3>💼 Trading Controls</h3>
            <div className="trading-inputs">
              <label>
                Lot Size:
                <input 
                  type="number" 
                  step="0.01" 
                  min="0.01" 
                  value={lotSize}
                  onChange={(e) => setLotSize(e.target.value)}
                />
              </label>
              <label>
                Stop Loss:
                <input 
                  type="number" 
                  step="0.01" 
                  placeholder="Optional"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                />
              </label>
              <label>
                Take Profit:
                <input 
                  type="number" 
                  step="0.01" 
                  placeholder="Optional"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                />
              </label>
            </div>
            
            <div className="trade-buttons">
              <button 
                onClick={() => openPosition('buy')} 
                className="trade-btn buy"
              >
                📈 BUY
              </button>
              <button 
                onClick={() => openPosition('sell')} 
                className="trade-btn sell"
              >
                📉 SELL
              </button>
            </div>
          </div>
          
          {/* Open Positions */}
          <div className="tool-section">
            <h3>📋 Open Positions ({positions.length})</h3>
            {positions.length === 0 ? (
              <p className="no-positions">No open positions</p>
            ) : (
              <div className="positions-list">
                {positions.map(position => {
                  const priceDiff = currentPrice - position.entryPrice;
                  const profit = position.type === 'buy' ? priceDiff : -priceDiff;
                  const profitAmount = profit * position.lotSize * 100;
                  
                  return (
                    <Draggable key={position.id}>
                      <div className={`position-card ${profitAmount >= 0 ? 'profit' : 'loss'}`}>
                        <div className="position-header">
                          <span className={`position-type ${position.type}`}>
                            {position.type.toUpperCase()}
                          </span>
                          <span className="position-lot">{position.lotSize} lots</span>
                        </div>
                        <div className="position-details">
                          <div>Entry: {position.entryPrice.toFixed(2)}</div>
                          <div>Current: {currentPrice.toFixed(2)}</div>
                          <div className="position-pnl">
                            P/L: ${profitAmount.toFixed(2)}
                          </div>
                        </div>
                        <button 
                          onClick={() => closePosition(position.id)}
                          className="close-position-btn"
                        >
                          Close
                        </button>
                      </div>
                    </Draggable>
                  );
                })}
              </div>
            )}
            
            {positions.length > 0 && (
              <button onClick={closeAllPositions} className="action-btn close-all">
                Close All Positions
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="footer">
        <p>Paper Trading Simulator - Practice without risk | XAU/USD (Gold)</p>
      </footer>
    </div>
  );
};

export default TradingSimulator;
