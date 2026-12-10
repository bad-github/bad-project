import {memo, useEffect, useRef} from 'react';
import type {EChartsOption} from 'echarts';
import echarts from './echarts.config';
import {useTheme} from '@/hooks/use-theme';
import type {ECharts} from 'echarts/core';
import {chartMask} from './tool';
import {useRemSize} from '@/hooks/use-rem-size';

type TProps = {
  options: EChartsOption;
  style?: React.CSSProperties;
  loading?: boolean;
};

const BaseChart = (props: TProps) => {
  const remSize = useRemSize();
  const {resolvedTheme: theme = 'light'} = useTheme();
  const {options, style, loading} = props;
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<ECharts>(null);

  useEffect(() => {
    chartInstance.current = echarts.init(chartRef.current!, theme);
    function updateSize() {
      chartInstance.current?.resize();
    }

    // 界面缩放或侧栏变化不会触发 window.resize，需监听图表容器自身。
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(chartRef.current!);
    window.addEventListener('resize', updateSize);

    return () => {
      resizeObserver.disconnect();
      chartInstance.current?.dispose();
      chartInstance.current = null;
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  useEffect(() => {
    // v6 提供了不用重新init和setOption的主题切换：经试验还是需要setOption
    chartInstance.current?.setTheme(theme === 'dark' ? 'dark' : 'default');
  }, [theme]);

  useEffect(() => {
    if (loading) {
      // 加载遮罩独立于图表 option，字号、旋转半径和线宽需要单独换算为数字像素。
      chartInstance.current?.showLoading({
        text: 'loading...',
        maskColor: chartMask[theme],
        fontSize: 0.75 * remSize,
        spinnerRadius: 0.625 * remSize,
        lineWidth: 0.3125 * remSize,
      });
    } else {
      chartInstance.current?.hideLoading();
    }
  }, [loading, theme, remSize]);

  useEffect(() => {
    if (!options) return;
    chartInstance.current?.setOption(options);
  }, [options, theme]);

  return <div className="border" ref={chartRef} style={style}></div>;
};

export default memo(BaseChart);
