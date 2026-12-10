import {useMemo, useState} from 'react';
import {useMeasure} from 'react-use';
import {data1, options1} from './tool';
import BaseChart from '@/components/echarts/base-chart';
import {text} from '@workspace/utils';
import {useRemSize} from '@/hooks/use-rem-size';

export default function DynamicLabel() {
  const remSize = useRemSize();
  const [data] = useState(data1);
  const [ref, {width}] = useMeasure<HTMLDivElement>();

  const options = useMemo(() => {
    const baseOptions = options1(remSize);
    const gridRight = 5 * remSize;
    const maxLabelLength = Math.min(
      data.reduce((max, v) => {
        // 测量字号与图中的轴标签一致，测量结果已经是像素，无需再次缩放。
        return Math.max(max, text.getTextWidth(v.ruleName, `${0.75 * remSize}px`));
      }, 0),
      8.125 * remSize
    );

    const labelWidth = maxLabelLength + 0.625 * remSize;
    const gridLeft = maxLabelLength + 2.5 * remSize;

    return {
      ...baseOptions,
      grid: {
        ...baseOptions.grid,
        // 轴标签宽度之外，保留 2.5rem 的间距。
        left: gridLeft,
      },
      yAxis: {
        ...baseOptions.yAxis,
        axisLabel: {
          ...(baseOptions.yAxis as any)?.axisLabel,
          width: labelWidth,
        },
      },
      series: [
        {
          ...(baseOptions?.series as any)?.[0],
          label: {
            ...(baseOptions?.series as any)?.[0]?.label,
            // position: [0, 0],
            position: width ? [(width || 1920) - gridLeft - gridRight, 0] : 'inside',
            offset: [0.5 * remSize, 0.25 * remSize],
          },
        },
      ],
      dataset: {
        dimensions: (baseOptions.dataset as any).dimensions,
        source: data,
      },
    };
  }, [data, width, remSize]);

  return (
    <div ref={ref}>
      <BaseChart options={options} style={{height: '100%'}} />
    </div>
  );
}
