import {useRemSize} from '@/hooks/use-rem-size';
import {ReactTree} from '@/components/react-tree';
import {getMock} from '@/mock';
import {InputPopover} from '@badnpm/ui';
import {useQuery} from '@tanstack/react-query';

// 下拉树设计高度为 18.75rem；ReactTree 的 height API 接受实际 CSS 像素。
const TREE_VIEWPORT_HEIGHT_REM = 18.75;

export default function UITreeSelect() {
  const remSize = useRemSize();
  const {data} = useQuery({queryKey: ['address'], retry: 0, queryFn: async () => (await getMock()).address.getTree()});

  return (
    <div>
      <InputPopover
        className="w-120"
        renderContent={() => <ReactTree data={data ?? []} height={TREE_VIEWPORT_HEIGHT_REM * remSize} />}
      />
    </div>
  );
}
