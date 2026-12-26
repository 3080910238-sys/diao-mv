export interface Chapter {
  no: string;
  name: string;
  desc: string;
  time: number;
}

export const CHAPTERS: Chapter[] = [
  { no: '序', name: '名字', desc: '雪夜、两个名字、十八年之约', time: 0 },
  { no: '一', name: '大漠', desc: '被押在赌约上的笨孩子', time: 24.691 },
  { no: '二', name: '江湖', desc: '一招和亲，一颗赤子之心', time: 62.596 },
  { no: '三', name: '少侠', desc: '他们把“侠”字贴在他身上', time: 85.185 },
  { no: '四', name: '传说', desc: '说书人的嘴，与无人肯信的襄阳', time: 100.968 },
  { no: '五', name: '城头', desc: '五绝、降龙、桃花岛与几阵风', time: 147.114 },
  { no: '六', name: '金身', desc: '这一次，全城把命压在他身上', time: 161.962 },
  { no: '七', name: '苍穹', desc: '既我此生为侠，便只对苍穹出弓', time: 177.31 },
];

export function chapterIndexAt(t: number): number {
  let idx = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (t >= CHAPTERS[i].time) idx = i;
  }
  return idx;
}
