import {useEffect, useRef} from 'react';
import useEcharts from '@/hooks/use-echarts';
import {options2} from './tool';
import {useRemSize} from '@/hooks/use-rem-size';

export default function PieLine() {
  const remSize = useRemSize();
  const {instance, version, chartRef, setOptions} = useEcharts();
  const lastHighlightIndex = useRef<number[]>([]);

  useEffect(() => {
    if (!instance) return;
    const scaledOptions = options2(remSize) as any;
    // 实例首次使用完整配置；后续缩放只提交样式，避免重复初始化和覆盖联动状态。
    if (!instance.getOption()) {
      setOptions(scaledOptions);
      return;
    }
    // 缩放只更新样式，不重新提交饼图的 encode、formatter 与数据，保留当前联动维度。
    setOptions({
      textStyle: scaledOptions.textStyle,
      legend: scaledOptions.legend,
      tooltip: scaledOptions.tooltip,
      grid: scaledOptions.grid,
      xAxis: scaledOptions.xAxis,
      yAxis: scaledOptions.yAxis,
      series: scaledOptions.series.map((series: any) => ({
        symbolSize: series.symbolSize,
        lineStyle: series.lineStyle,
        emphasis: series.emphasis,
        selectedOffset: series.selectedOffset,
        labelLine: series.labelLine,
        ...(series.label ? {label: {fontSize: series.label.fontSize}} : {}),
      })),
    });
  }, [instance, remSize]);

  useEffect(() => {
    if (!instance) return;
    const updateAxis = (event: any) => {
      const xAxisInfo = event.axesInfo[0];
      if (xAxisInfo) {
        const dimension = xAxisInfo.value + 1;
        instance.setOption({
          series: {
            id: 'pie',
            label: {
              formatter: '{b}: {@[' + dimension + ']} ({d}%)',
            },
            encode: {
              value: dimension,
              tooltip: dimension,
            },
          },
        });
      }
    };
    const handlePieClick = (event: any) => {
      if (event.seriesId === 'pie' && event.seriesType === 'pie') {
        const currentDimension = event.encode.value[0];
        // 获取点击区域的具体数值
        const value = event.value[currentDimension];
        console.log(`点击了饼图, 名称: ${event.name}, 索引: ${event.dataIndex}, 数值: ${value}`);
        // 取消上次高亮
        instance.dispatchAction({
          type: 'downplay',
          seriesIndex: lastHighlightIndex.current,
        });
        lastHighlightIndex.current = [event.dataIndex];
        instance.dispatchAction({
          type: 'highlight',
          seriesIndex: lastHighlightIndex.current,
        });
      }
    };
    instance.on('updateAxisPointer', updateAxis);
    instance.on('click', handlePieClick);

    return () => {
      instance.off('updateAxisPointer', updateAxis);
      instance.off('click', handlePieClick);
    };
  }, [version]);

  // @ts-expect-error todo
  const _initSelect = () => {
    if (!instance) return;
    // 默认选中扇形某个区域
    instance.dispatchAction({
      type: 'select',
      seriesId: 'pie',
      dataIndex: 0,
    });
  };

  return <div className="border" ref={chartRef}></div>;
}
