# XAU/USD Trading Simulator 📊

A professional paper trading simulator for practicing gold (XAU/USD) trading with advanced charting and drawing tools.

## Features

### 📈 Trading Features
- **Real-time Price Simulation**: Live price updates for XAU/USD
- **Paper Trading**: Practice trading with virtual $10,000 balance
- **Buy/Sell Positions**: Open and close trades with customizable lot sizes
- **Stop Loss & Take Profit**: Set risk management levels
- **Live P/L Tracking**: Monitor profit/loss on open positions
- **Draggable Position Cards**: Move position cards around for better workspace organization

### 🎨 Drawing & Analysis Tools (Like MT5)
- **Freehand Drawing**: Draw freely on the chart with customizable colors and stroke width
- **Trend Lines**: Add straight lines for trend analysis
- **Rectangles**: Mark support/resistance zones
- **Circles**: Highlight important areas
- **Arrows**: Indicate direction and signals
- **Text Annotations**: Add notes and labels
- **Emoji Support**: Insert trading emojis (📈📉💰🎯⚠️✅❌🔥💎🚀📊📝)
- **Color Customization**: Choose any color for your drawings
- **Stroke Width Control**: Adjust line thickness
- **Delete Tools**: Remove selected objects or clear all drawings

### 💻 Technical Features
- **Lightweight Charts**: Professional candlestick charting library
- **Fabric.js Canvas**: Advanced drawing capabilities
- **Responsive Design**: Works on desktop and mobile
- **Dark Theme**: Easy on the eyes for long trading sessions

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

```bash
cd trading-simulator
npm install
```

### Running the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## How to Use

### Trading
1. Set your desired lot size (default: 0.01)
2. Optionally set Stop Loss and Take Profit levels
3. Click BUY (📈) or SELL (📉) to open a position
4. Monitor your P/L in real-time
5. Close individual positions or close all at once

### Drawing & Analysis
1. Select a drawing tool from the toolbar
2. Choose your color and line width
3. Draw on the chart overlay
4. Use emojis to mark important levels
5. Delete unwanted elements or clear all drawings

### Position Management
- Drag position cards to reorganize your workspace
- Green border = profitable position
- Red border = losing position
- Click "Close" to exit a specific trade
- Click "Close All Positions" to exit all trades

## Project Structure

```
trading-simulator/
├── src/
│   ├── App.jsx                 # Main app component
│   ├── TradingSimulator.jsx    # Trading simulator component
│   ├── TradingSimulator.css    # Styles
│   ├── index.css              # Global styles
│   └── main.jsx               # Entry point
├── public/
├── index.html
└── package.json
```

## Technologies Used

- **React** - UI framework
- **Vite** - Build tool and dev server
- **Lightweight Charts** - TradingView's charting library
- **Fabric.js** - Canvas drawing library
- **React Draggable** - Draggable position cards
- **UUID** - Unique ID generation for positions

## Tips for Practice

1. Start with small lot sizes (0.01) to practice risk management
2. Use drawing tools to mark key support/resistance levels
3. Add emojis to mark important news events or levels
4. Practice different strategies without real money risk
5. Review your trades and learn from both wins and losses

## License

MIT License - Feel free to use this for learning and practice!

---

**Happy Trading! 🚀💰**
