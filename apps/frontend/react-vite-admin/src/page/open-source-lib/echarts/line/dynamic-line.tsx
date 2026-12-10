import useEcharts from '@/hooks/use-echarts';
import {useEffect, useMemo, useRef, useState} from 'react';
import {options2} from './tool';
import useAutoScrollZoom from '@/hooks/use-auto-scroll-zoom';
import {useRemSize} from '@/hooks/use-rem-size';

export default function DynamicLine() {
  const remSize = useRemSize();
  const {instance, version, chartRef, setOptions} = useEcharts();
  const {getNextDataZoom} = useAutoScrollZoom({
    instance,
    version,
    // 兼容滑块的移动
    getZoomId: (id: string) => id.replace(/-(slider|inside)$/, ''),
  });

  const [options] = useState<any>(() => options2(remSize));
  const scaledOptions = useMemo<any>(() => options2(remSize), [remSize]);
  const [x, setX] = useState(['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'day7']);
  const [y, setY] = useState([150, 230, 224, 218, 135, 147, 260]);
  const zoomRef = useRef<boolean>(false);
  useEffect(() => {
    const sliderStyle = {
      height: scaledOptions.dataZoom[0].height,
      bottom: scaledOptions.dataZoom[0].bottom,
      textStyle: scaledOptions.dataZoom[0].textStyle,
      moveHandleSize: scaledOptions.dataZoom[0].moveHandleSize,
    };
    const lineStyle = {
      symbolSize: scaledOptions.series[0].symbolSize,
      lineStyle: scaledOptions.series[0].lineStyle,
    };
    // 首次数据仍由原来的定时器提交，避免仅有样式时提前创建不完整的图表组件。
    if (!options.xAxis.data.length) return;
    // 只提交样式，不提交 start/end、轴数据或系列数据，保留用户当前查看的范围。
    setOptions({
      textStyle: scaledOptions.textStyle,
      grid: scaledOptions.grid,
      xAxis: {axisLabel: scaledOptions.xAxis.axisLabel, axisTick: scaledOptions.xAxis.axisTick},
      yAxis: {axisLabel: scaledOptions.yAxis.axisLabel, axisTick: scaledOptions.yAxis.axisTick},
      dataZoom: [{id: options.dataZoom[0].id, ...sliderStyle}],
      series: [lineStyle],
    });
  }, [scaledOptions]);

  useEffect(() => {
    if (!instance) return;
    const handleDataZoomChange = () => {
      zoomRef.current = true;
    };
    instance.on('datazoom', handleDataZoomChange);
    return () => {
      instance.off('datazoom', handleDataZoomChange);
    };
  }, [instance, version]);

  // appendData
  /* useEffect(() => {
    if (x.length > 100) return;
    const timer = setInterval(() => {
      const newX = [...x, `day${x.length + 1}`];
      const newY = [...y, Math.floor(Math.random() * 100)];
      setX(newX);
      setY(newY);
      data.xAxis.data = x;
      data.series[0].data = y;
      if (zoomRef.current) {
        const option: any = instance?.getOption();
        const startIndex = option.dataZoom[0].startValue;
        const endIndex = option.dataZoom[0].endValue;
        data.dataZoom[0].startValue = x[startIndex];
        // data.dataZoom[0].endValue = x[endIndex];
        data.dataZoom[0].endValue = x[endIndex + 1];
      } else {
        // 要保证endValue是echartsInstance.current.setOption(data)中data的最后一项
        data.dataZoom[0].endValue = x[x.length - 1];
      }
      setOptions({...data});
    }, 1000);
    return () => clearInterval(timer);
  }, [x.length, y.length]); */
  useEffect(() => {
    if (x.length > 100) return;
    const timer = setInterval(() => {
      const newX = [...x, `day${x.length + 1}`];
      const newY = [...y, Math.floor(Math.random() * 100)];
      setX(newX);
      setY(newY);
      options.xAxis.data = x;
      options.series[0].data = y;
      const nextZoom = getNextDataZoom(options.dataZoom[0].id, x.length);
      // 数据更新时同样合并当前尺寸，避免定时器把缩放后的样式还原。
      setOptions({
        ...options,
        textStyle: scaledOptions.textStyle,
        grid: scaledOptions.grid,
        xAxis: {...options.xAxis, axisLabel: scaledOptions.xAxis.axisLabel, axisTick: scaledOptions.xAxis.axisTick},
        yAxis: scaledOptions.yAxis,
        series: [{...scaledOptions.series[0], data: options.series[0].data}],
        dataZoom: [{...scaledOptions.dataZoom[0], ...(nextZoom ?? {})}, ...options.dataZoom.slice(1)],
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [x.length, y.length, scaledOptions]);

  return <div className="border" ref={chartRef}></div>;
}
