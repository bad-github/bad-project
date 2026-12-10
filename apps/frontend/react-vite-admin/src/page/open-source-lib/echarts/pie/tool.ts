import type {EChartsOption} from 'echarts';

// 百分比位置和半径继续按容器计算；数字视觉尺寸随实际根字号变化。
export const options1 = (remSize: number): EChartsOption => ({
  textStyle: {fontSize: 0.75 * remSize},
  title: {
    textStyle: {fontSize: 1.125 * remSize},
    padding: 0.3125 * remSize,
    text: 'Referer of a Website',
    left: '2%',
    top: 0.75 * remSize,
  },
  tooltip: {
    textStyle: {fontSize: 0.875 * remSize},
    padding: 0.625 * remSize,
    trigger: 'item',
    /**
     * params.marker 就是那个带颜色的圆点 HTML
     * params.seriesName 对应 {a}
     * params.name 对应 {b}
     * params.value 对应 {c}
     * params.percent 对应 {d}
     * 自定义marker
     * <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:${params.color};"></span> =
     */
    // formatter: '{a} <br/>{b}: {c} ({d}%)',
    formatter: function (params: any) {
      return `${params.seriesName}
              <br/>
              ${params.marker} ${params.name}: ${params.value} (${params.percent}%)`;
    },
  },
  // 分类的位置
  legend: {
    textStyle: {fontSize: 0.75 * remSize},
    itemWidth: 1.5625 * remSize,
    itemHeight: 0.875 * remSize,
    itemGap: 0.5 * remSize,
    padding: 0.3125 * remSize,
    top: 'center',
    left: '2%',
    orient: 'vertical',
  },
  series: [
    {
      name: 'Access From',
      type: 'pie',
      selectedOffset: 0.625 * remSize,
      selectedMode: 'single',
      label: {
        fontSize: 0.75 * remSize,
        // position: 'center',
        show: true,
        /**
         * {a}: 系列名称 (series.name)
         * {b}: 数据项名称 (data.name)
         * {c}: 数值 (data.value)
         * {d}: 百分比 (percent)
         *
         * {a|{a}}: 用 a 样式渲染系列名称
         * {abg|}: 这是一个空的样式块，通常在 rich 中被定义为背景图或背景色（abg 通常是 "Title Background" 的缩写）。
         * {hr|}: 这是一个空的样式块，通常定义了宽度、高度和背景色，用来模拟一条水平分割线
         * {per|{d}%}: 用 per 样式渲染百分比
         */
        formatter: '{a|{a}}{abg|}\n{hr|}\n    {b|{b}:}{c}, {per|{d}%}    ',
        borderColor: 'var(--border)',
        borderWidth: 1,
        borderRadius: 0.25 * remSize,
        rich: {
          a: {
            align: 'center',
            padding: 0.375 * remSize,
          },
          hr: {
            borderColor: 'var(--border)',
            width: '100%',
            borderWidth: 1,
            height: 0,
          },
          b: {
            fontSize: 0.875 * remSize,
            fontWeight: 'bold',
            padding: 0.375 * remSize,
          },
          per: {
            color: '#fff',
            backgroundColor: 'var(--primary)',
            padding: [0.125 * remSize, 0.25 * remSize],
            borderRadius: 0.25 * remSize,
          },
        },
      },
      labelLine: {
        show: true,
        length: 6.25 * remSize,
        length2: 0.9375 * remSize,
      },
      emphasis: {
        label: {
          fontSize: 0.75 * remSize,
          show: true,
          // fontSize: 18,
          fontWeight: 'bold',
        },
      },
      data: [
        {value: 1048, name: 'Search Engine', selected: true, itemStyle: {color: '#FF994C'}},
        {value: 735, name: 'Direct', itemStyle: {color: '#5070DD'}},
        {value: 580, name: 'Email', itemStyle: {color: '#FFD109'}},
        {value: 484, name: 'Union Ads', itemStyle: {color: '#FB628B'}},
        {value: 300, name: 'Video Ads', itemStyle: {color: '#785DB0'}},
      ],
    },
  ],
});

const lineColors = ['#FF994C', '#5070DD', '#FFD109', '#FB628B'];
export const options2 = (remSize: number): EChartsOption => ({
  textStyle: {fontSize: 0.75 * remSize},
  legend: {
    textStyle: {fontSize: 0.75 * remSize},
    itemWidth: 1.5625 * remSize,
    itemHeight: 0.875 * remSize,
    itemGap: 0.5 * remSize,
    padding: 0.3125 * remSize,
    top: remSize,
  },
  tooltip: {
    textStyle: {fontSize: 0.875 * remSize},
    padding: 0.625 * remSize,
    trigger: 'axis',
  },
  dataset: {
    source: [
      ['product', '2012', '2013', '2014', '2015', '2016', '2017'],
      ['Milk Tea', 56.5, 82.1, 88.7, 70.1, 53.4, 85.1],
      ['Matcha Latte', 51.1, 51.4, 55.1, 53.3, 73.8, 50],
      ['Cheese Cocoa', 40.1, 62.2, 69.5, 36.4, 45.2, 32.5],
      ['Walnut Brownie', 25.2, 37.1, 41.2, 18, 33.9, 50],
    ],
  },
  xAxis: {
    axisLabel: {fontSize: 0.75 * remSize, margin: 0.5 * remSize},
    axisTick: {length: 0.3125 * remSize},
    type: 'category',
    boundaryGap: false,
    axisPointer: {
      triggerEmphasis: false,
    },
  },
  yAxis: {
    axisLabel: {fontSize: 0.75 * remSize, margin: 0.5 * remSize},
    type: 'value',
    gridIndex: 0,
    axisLine: {
      show: true,
    },
    axisTick: {
      length: 0.3125 * remSize,
      show: true,
    },
  },
  grid: {top: 4 * remSize, bottom: '50%'},
  series: [
    {
      type: 'line',
      symbolSize: 0.375 * remSize,
      lineStyle: {width: 0.125 * remSize},
      smooth: true,
      seriesLayoutBy: 'row',
      itemStyle: {
        color: lineColors[0],
      },
      // 高亮时的样式
      emphasis: {
        disabled: true, // 鼠标移入时同时禁止高亮，只允许dispatchAction事件触发高亮，需要搭配axisPointer的配合使用
        // focus: 'series', // 让其他不相关的线变透明（变暗）
        lineStyle: {
          shadowBlur: 0.3125 * remSize, // 阴影模糊程度
          shadowColor: lineColors[0], // 阴影颜色，通常设为与线条颜色一致
          shadowOffsetY: 0.125 * remSize,
          width: 0.1875 * remSize,
        },
      },
    },
    {
      type: 'line',
      symbolSize: 0.375 * remSize,
      lineStyle: {width: 0.125 * remSize},
      smooth: true,
      seriesLayoutBy: 'row',
      itemStyle: {
        color: lineColors[1],
      },
      emphasis: {
        // focus: 'series',
        lineStyle: {
          shadowBlur: 0.3125 * remSize,
          shadowColor: lineColors[1],
          shadowOffsetY: 0.125 * remSize,
          width: 0.1875 * remSize,
        },
      },
    },
    {
      type: 'line',
      symbolSize: 0.375 * remSize,
      lineStyle: {width: 0.125 * remSize},
      smooth: true,
      seriesLayoutBy: 'row',
      itemStyle: {
        color: lineColors[2],
      },
    },
    {
      type: 'line',
      symbolSize: 0.375 * remSize,
      lineStyle: {width: 0.125 * remSize},
      smooth: true,
      seriesLayoutBy: 'row',
      itemStyle: {
        color: lineColors[3],
      },
    },
    {
      type: 'pie',
      selectedOffset: 0.625 * remSize,
      labelLine: {length: 0.9375 * remSize, length2: 0.9375 * remSize},
      id: 'pie',
      top: '55%',
      radius: ['30%', '60%'],
      selectedMode: 'single',
      // emphasis: {
      //   focus: 'self',
      // },
      color: lineColors,
      tooltip: {
        textStyle: {fontSize: 0.875 * remSize},
        padding: 0.625 * remSize,
        trigger: 'item',
        formatter: function (params) {
          const index = (params.encode as any)?.value[0];
          const val = (params.value as any)?.[index];
          return `${params.marker} ${params.name}: <b>${val}</b> (${params.percent}%)`;
        },
      },
      label: {
        fontSize: 0.75 * remSize,
        formatter: '{b}: {@2017} ({d}%)',
      },
      encode: {
        // 去寻找名为 product 的那一列,饼图会把这一列的内容（Milk Tea, Matcha Latte 等）作为每个扇区的名称（即 {b}）
        itemName: 'product',
        // 去寻找名为 2017 的那一列,饼图会把这一列的数值作为扇区的大小/比例（即 {c}）
        value: '2017',
        tooltip: '2017',
      },
      // data: [
      //   {name: 'Milk Tea', selected: true}, // 名字必须和 source 里的第一列完全对应
      //   {name: 'Matcha Latte'},
      //   {name: 'Cheese Cocoa'},
      //   {name: 'Walnut Brownie'},
      // ],
    },
  ],
});
