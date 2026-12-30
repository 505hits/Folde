"use client";

// The complete Zen Old Mincho, Chinese and Japanese characters included: about
// 240 font rules. Imported by HeadingFontLoader only when a page needs them.
import { Zen_Old_Mincho } from 'next/font/google';

const full = Zen_Old_Mincho({ weight: ['400', '700'], subsets: ['latin'], display: 'swap', preload: false });

export default function CjkHeadingFont() {
  return <span hidden className={full.className} />;
}
