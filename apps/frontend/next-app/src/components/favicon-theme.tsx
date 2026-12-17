'use client';

import {useFaviconTheme} from '@/hooks/use-favicon-theme';

/** 仅负责在根布局挂载全局 favicon 监听。 */
export default function FaviconTheme() {
  useFaviconTheme();
  return null;
}
