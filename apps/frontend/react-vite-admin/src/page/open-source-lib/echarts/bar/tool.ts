import * as echarts from 'echarts/core';
import type {EChartsOption} from 'echarts';
import type {BarData} from '../types';
import {number} from '@workspace/utils';

export const data1: BarData[] = [
  {issueNum: 100000000000, ruleName: '很长的很长的很长的很长的很长的很长的规则'},
  {issueNum: 99999999, ruleName: '规则2'},
  {issueNum: 999999999, ruleName: '规则3'},
];

// ECharts 的尺寸参数使用数字像素；remSize 是当前 1rem 的实际像素数。
export const options1 = (remSize: number): EChartsOption => ({
  textStyle: {fontSize: 0.75 * remSize},
  grid: {
    top: 1.5 * remSize,
    // 右侧预留数字标签的宽度。
    right: 5 * remSize,
    bottom: 0,
    left: (8.125 + 2.5) * remSize,
  },
  tooltip: {
    textStyle: {fontSize: 0.875 * remSize},
    padding: 0.625 * remSize,
    show: true,
  },
  yAxis: {
    type: 'category',
    axisLabel: {
      /**
       * 标签文字最多占 8.125rem，另留 0.625rem 的空隙；
       * 短标签仍由文字实际宽度决定，不会强行撑满最大宽度。
       */
      width: (8.125 + 0.625) * remSize,
      fontSize: 0.75 * remSize,
      margin: 0.5 * remSize,
      overflow: 'truncate',
    },
    axisLine: {
      show: false,
    },
    axisTick: {
      show: false, // 隐藏刻度线
    },
  },
  xAxis: {
    show: false,
  },
  series: [
    {
      type: 'bar',
      encode: {
        x: 'issueNum',
        y: 'ruleName',
      },
      barWidth: 1.25 * remSize,
      showBackground: true,
      backgroundStyle: {
        borderRadius: 3.125 * remSize,
      },
      label: {
        fontSize: 0.75 * remSize,
        distance: 0.3125 * remSize,
        show: true,
        formatter: (params: any) => {
          return `${params?.value?.issueNum || params?.value?.issueNum === 0 ? number.formatLargeNumber(params?.value?.issueNum?.toString()) : ''}`;
        },
      },
      itemStyle: {
        borderRadius: 3.125 * remSize,
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: 'rgba(0, 70, 198, 1)',
          },
          {
            offset: 1,
            color: 'rgba(0, 143, 255, 1)',
          },
        ]),
      },
      animation: true,
      animationDelay: 1000,
      animationDuration: 1500,
      animationDurationUpdate: 1500,
    },
  ],
  dataset: {
    dimensions: ['ruleName', 'issueNum'],
    source: [
      {issueNum: 100, ruleName: '规则1'},
      {issueNum: 200, ruleName: '规则2'},
    ],
  },
});

export const option2 = (remSize: number): EChartsOption => ({
  textStyle: {fontSize: 0.75 * remSize},
  grid: {top: 4.0625 * remSize, bottom: 5 * remSize},
  tooltip: {
    textStyle: {fontSize: 0.875 * remSize},
    padding: 0.625 * remSize,
    trigger: 'item',
  },
  xAxis: {
    axisLabel: {fontSize: 0.75 * remSize, margin: 0.5 * remSize},
    axisTick: {
      length: 0.3125 * remSize,
      show: true,
    },
    type: 'category',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  yAxis: {
    axisLabel: {fontSize: 0.75 * remSize, margin: 0.5 * remSize},
    nameTextStyle: {fontSize: 0.75 * remSize},
    nameGap: 0.9375 * remSize,
    name: 'count',
    type: 'value',
    axisLine: {
      show: true, // 显示轴线
    },
    axisTick: {
      length: 0.3125 * remSize,
      show: true, // 显示刻度
    },
  },
  series: [
    {
      label: {
        fontSize: 0.75 * remSize,
        distance: 0.3125 * remSize,
        show: true,
        position: 'top',
      },
      data: [120, 200, 150, 80, 70, 110, 130],
      type: 'bar',
    },
  ],
});
export const option3 = (remSize: number): EChartsOption => ({
  textStyle: {fontSize: 0.75 * remSize},
  grid: {top: 4.0625 * remSize, bottom: 5 * remSize},
  tooltip: {
    textStyle: {fontSize: 0.875 * remSize},
    padding: 0.625 * remSize,
    trigger: 'axis',
  },
  legend: {
    textStyle: {fontSize: 0.75 * remSize},
    itemWidth: 1.5625 * remSize,
    itemHeight: 0.875 * remSize,
    itemGap: 0.5 * remSize,
    padding: 0.3125 * remSize,
    data: ['bar1', 'bar2', 'bar3', 'bar4'],
    formatter(name) {
      return name;
    },
  },
  xAxis: {
    axisLabel: {fontSize: 0.75 * remSize, margin: 0.5 * remSize},
    axisTick: {
      length: 0.3125 * remSize,
      show: true,
    },
    type: 'category',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  },
  yAxis: {
    axisLabel: {fontSize: 0.75 * remSize, margin: 0.5 * remSize},
    type: 'value',
    axisLine: {
      show: true, // 显示轴线
    },
    axisTick: {
      length: 0.3125 * remSize,
      show: true, // 显示刻度
    },
  },
  series: [
    {
      label: {
        fontSize: 0.625 * remSize,
        distance: 0.3125 * remSize,
        show: true,
        position: 'inside',
      },
      itemStyle: {
        color: '#FB628B',
      },
      stack: 'one',
      name: 'bar1',
      type: 'bar',
      data: [10, 30, 50, 70, 90],
    },
    {
      label: {
        fontSize: 0.625 * remSize,
        distance: 0.3125 * remSize,
        show: true,
        position: 'inside',
      },
      itemStyle: {
        color: '#FFD109',
      },
      stack: 'one',
      name: 'bar2',
      type: 'bar',
      data: [20, 40, 60, 80, 100],
    },
    {
      label: {
        fontSize: 0.75 * remSize,
        distance: 0.3125 * remSize,
        show: true,
        position: 'top',
      },
      itemStyle: {
        color: '#5070DD',
      },
      name: 'bar3',
      type: 'bar',
      data: [30, 50, 70, 90, 110],
    },
    {
      label: {
        fontSize: 0.75 * remSize,
        distance: 0.3125 * remSize,
        show: true,
        position: 'top',
      },
      itemStyle: {
        color: '#FF994C',
      },
      name: 'bar4',
      type: 'bar',
      data: [40, 60, 80, 100, 120],
    },
  ],
});
