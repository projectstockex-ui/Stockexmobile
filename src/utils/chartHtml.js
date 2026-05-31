function buildChartHtml(candles, accentColor = '#22c55e') {
  const safe = JSON.stringify(candles || []).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0"/>
<script src="https://unpkg.com/lightweight-charts@4.2.0/dist/lightweight-charts.standalone.production.js"></script>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #111; height: 100%; }
  #chart { width: 100%; height: 100vh; }
  #empty { color: #888; font-family: sans-serif; text-align: center; padding-top: 40vh; }
</style>
</head><body>
<div id="chart"></div>
<div id="empty" style="display:none">No chart data</div>
<script>
(function() {
  var candles = ${safe};
  if (!candles || candles.length === 0) {
    document.getElementById('chart').style.display = 'none';
    document.getElementById('empty').style.display = 'block';
    return;
  }
  var el = document.getElementById('chart');
  var chart = LightweightCharts.createChart(el, {
    layout: { background: { color: '#111111' }, textColor: '#d1d5db' },
    grid: { vertLines: { color: '#1f1f1f' }, horzLines: { color: '#1f1f1f' } },
    rightPriceScale: { borderColor: '#2a2a2a' },
    timeScale: { borderColor: '#2a2a2a', timeVisible: true },
  });
  var series = chart.addCandlestickSeries({
    upColor: '${accentColor}', downColor: '#ef4444',
    borderUpColor: '${accentColor}', borderDownColor: '#ef4444',
    wickUpColor: '${accentColor}', wickDownColor: '#ef4444',
  });
  var data = candles.map(function(c) {
    return { time: c.time, open: +c.open, high: +c.high, low: +c.low, close: +c.close };
  }).filter(function(c) { return c.time && isFinite(c.close); });
  series.setData(data);
  chart.timeScale().fitContent();
  function resize() {
    chart.applyOptions({ width: el.clientWidth, height: el.clientHeight });
  }
  window.addEventListener('resize', resize);
  resize();
})();
</script>
</body></html>`;
}

export { buildChartHtml };
