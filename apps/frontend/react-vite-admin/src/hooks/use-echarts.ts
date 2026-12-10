import {useCallback, useEffect, useRef, useState} from 'react';
import type {ECharts, SetOptionOpts} from 'echarts/core';
import type {EChartsOption} from 'echarts';
import echarts from '@/components/echarts/echarts.config';
import {chartMask} from '@/components/echarts/tool';
import {useTheme} from '@/hooks/use-theme';
import {useRemSize} from '@/hooks/use-rem-size';

export default function useEcharts() {
  const remSize = useRemSize();
  const {resolvedTheme: theme = 'light'} = useTheme();
  const chartInstance = useRef<ECharts>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const lastOption = useRef<EChartsOption>(null);
  // 加载由命令式方法控制；保留当前状态，以便缩放时更新仍在显示的遮罩。
  const loadingRef = useRef(false);
  // 有一些外部hook可能需要注册echarts的其他事件，当实例销毁时需要重新监听，可实例的ref是无法作为依赖的，所以添加一个版本号
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!chartRef.current) return;
    chartInstance.current = echarts.init(chartRef.current, theme);
    setVersion((v) => v + 1);
    setOptions(lastOption.current);

    function updateSize() {
      chartInstance.current?.resize();
    }

    // 界面缩放或侧栏变化不会触发 window.resize，需监听图表容器自身。
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(chartRef.current!);
    window.addEventListener('resize', updateSize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      chartInstance.current?.dispose();
      chartInstance.current = null;
    };
  }, []);

  useEffect(() => {
    chartInstance.current?.setTheme(theme === 'dark' ? 'dark' : 'default');
  }, [theme]);

  function setOptions(options: EChartsOption | null, opts?: SetOptionOpts) {
    if (!options) return;
    lastOption.current = options;
    chartInstance.current?.setOption(options, opts);
  }

  const showLoading = useCallback(() => {
    loadingRef.current = true;
    // 加载遮罩不继承 option 中的字号，这些参数只接受数字像素。
    chartInstance.current?.showLoading({
      text: 'loading...',
      maskColor: chartMask[theme],
      fontSize: 0.75 * remSize,
      spinnerRadius: 0.625 * remSize,
      lineWidth: 0.3125 * remSize,
    });
  }, [remSize, theme]);

  useEffect(() => {
    if (loadingRef.current) showLoading();
  }, [showLoading]);

  function hideLoading() {
    loadingRef.current = false;
    chartInstance.current?.hideLoading();
  }

  return {
    // 返回 ref 时用 get，是为了避免返回“值快照”，而是始终读到 ref.current 的最新值。除了hook的内部状态或dom ref，建议都使用get
    get instance() {
      return chartInstance.current;
    },
    version,
    chartRef,
    setOptions,
    showLoading,
    hideLoading,
  };
}
