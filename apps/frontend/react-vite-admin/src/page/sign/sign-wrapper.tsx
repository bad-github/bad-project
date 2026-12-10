import React, {useRef, useState} from 'react';
import PaletteSwitch from '../../components/palette-switch';
import LngSwitch from '../../components/lng-switch';
import ThemeSwitch from '../../components/theme-switch';
import SignAnimation from './sign-animation';

export default function SignWrapper({children}: {children: React.ReactNode}) {
  // 将鼠标绝对坐标状态提升到整页的最顶层
  const [mousePos, setMousePos] = useState({x: 0, y: 0});
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({x: e.clientX, y: e.clientY});
  };

  const handleMouseLeave = () => {
    // 鼠标移出浏览器视口时，让全场动画完美回正
    // setMousePos({ x: 0, y: 0 });
  };
  // 登录相关页面独立滚动，内部网格至少铺满视口，并可被内容撑高。
  // 全局 html 的滚动规则继续服务于后台布局。
  return (
    <div className="h-dvh overflow-y-auto">
      <div
        className="grid min-h-full lg:grid-cols-2"
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <SignAnimation mousePos={mousePos} containerRef={containerRef} />
        <div className="relative flex items-center justify-center p-6 md:p-12">
          {children}
          <div className="bg-accent absolute top-4 right-4 flex items-center rounded-full px-3 py-1">
            <PaletteSwitch />
            <LngSwitch />
            <ThemeSwitch />
          </div>
          <div className="text-muted-foreground *:[a]:hover:text-primary absolute bottom-4 text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
            Copyright © 2025
          </div>
        </div>
      </div>
    </div>
  );
}
