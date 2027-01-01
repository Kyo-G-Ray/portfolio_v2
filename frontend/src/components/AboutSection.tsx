import { ChapterCards } from './ChapterCards';
export function AboutSection() {
  return <ChapterCards id="about" cards={[
    {label:'AI & Web Developer',title:'プロフィール',image:'/figs/screenNow.jpg',imageAlt:'以前のポートフォリオのトップ画面',text:'Web開発に5年以上携わり、機械学習モデルの構築や業務の自動化にも取り組んでいます。'},
    {label:'開発で大切にしていること',title:'信頼をWebでつなげる',text:'対話を通じて課題を見つけ、事業に集中できるよう開発と業務改善の両面から支援します。',href:'https://github.com/Kyo-G-Ray',link:'GitHub'}
  ]}/>;
}
