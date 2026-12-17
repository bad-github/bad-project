import {createLocalizedMetadata} from '@/config/seo';

type Props = Readonly<{
  children: React.ReactNode;
}>;

// 为 Logo 页生成当前语言的标题、描述、canonical 和 hreflang。
export const generateMetadata = createLocalizedMetadata('/logo', 'Logo');

export default function LogoLayout({children}: Props) {
  return <main className="px-fluid-sm-lg py-8">{children}</main>;
}
