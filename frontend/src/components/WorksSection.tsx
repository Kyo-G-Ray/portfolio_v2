import { ChapterCards } from './ChapterCards';
import { useState, useEffect } from 'react';
import { getImageUrl } from '../utils/storage';
import { fetchDataWithImageUrl } from '../utils/fetchImage';

import { fetchWorks } from '../../api/work';  // 制作実績API
import { fetchInterviews } from '../../api/interview';  // インタビューAPI


const excludedWorks = new Set([
  '特許資料作成自動化ツール開発',
  '営業先一括作成ツール開発',
  'スプレッドシート・営業先作成ツール開発',
]);

// The copied development fixtures still reference the WordPress edition.
function fixtureImage(source: string) {
  return source?.endsWith('/wp-content/uploads/2024/08/docomo.png')
    ? '/figs/work_interview/docomo.webp'
    : source;
}

type workProps = {
  works: any[] | null;
  setWorks: React.Dispatch<React.SetStateAction<any[] | null>>;
}

export function WorksSection({ works, setWorks }: workProps) {

  const isLocalDev = import.meta.env.VITE_DEV;  // ローカル開発の場合True

  const [worksWithoutImage, setWorksWithoutImage] = useState<any[] | null>(null); // データとローディング状態
  const [isDoneFetchWorks, setIsDoneFetchWorks] = useState(false);  // 一度画像URL取得が完了したかどうかのフラグ

  // works初回読み込み
  useEffect(() => {
    const loadWorkData = async () => {
      const data = await fetchWorks();
      setWorksWithoutImage(data);
    };
      if (isLocalDev) setWorksWithoutImage([]);
      else loadWorkData();
  }, []);

  // worksが更新されたら画像URLを取得してworksに反映
  useEffect(() => {
    if (isDoneFetchWorks) { return; }  // 既に一度取得済みなら処理しない
    if (!worksWithoutImage) { return; }

    if (!isLocalDev) {
      console.log("prod work images fetch...");

      const fetchUrls = async (works) => {
      const worksWithUrls = await Promise.all(works.filter(work=>!excludedWorks.has(work.title?.trim())).map(async work => ({
        ...work, imageUrl:await getImageUrl(work.image,'public'),
      })));
      setWorks(worksWithUrls);
      };
      fetchUrls(worksWithoutImage);
    }

    else {
      console.log("dev work images fetch...");
      const PARSED_WORKS = JSON.parse(import.meta.env.VITE_WORK);  // ローカルの場合は環境変数からのデータに対しても画像URLを追加処理
      
      const PARSED_WORKS_WITHURL = PARSED_WORKS.filter(work=>!excludedWorks.has(work.title?.trim())).map((work) => {
        return { 
          ...work, 
          imageUrl: fixtureImage(work.image)  // 新しいプロパティとして imageUrl を追加
        };
      });
      setWorks(PARSED_WORKS_WITHURL);
    }

    setIsDoneFetchWorks(true);  // 一度画像URLの取得が完了したことを示す
}, [worksWithoutImage]);


    // インタビュー読み込み
  const [interviews, setInterviews] = useState<any[] | null>(null); // データとローディング状態
  const [interviewsWithoutImage, setInterviewsWithoutImage] = useState<any[] | null>(null); // データとローディング状態
  const [isDoneFetchInterviews, setIsDoneFetchInterviews] = useState(false);  // 一度画像URL取得が完了したかどうかのフラグ

  useEffect(() => {
    const loadInterviewData = async () => {
      const data = await fetchInterviews();
      setInterviewsWithoutImage(data);
    };
    if (isLocalDev) setInterviewsWithoutImage([]);
    else loadInterviewData();
  }, []);

  useEffect(() => {
    if (isDoneFetchInterviews) { return; }  // 既に一度取得済みなら処理しない
    if (!interviewsWithoutImage) { return; }

    if (!isLocalDev) {
      console.log("prod interview images fetch...");

      const fetchUrls = async (interviews) => {
      const interviewsWithUrls = await fetchDataWithImageUrl(interviews, getImageUrl, 'public');
      setInterviews(interviewsWithUrls);
      };
      fetchUrls(interviewsWithoutImage);
    }
    else {
      console.log("dev interview images fetch...");

      const PARSED_INTERVIEW = JSON.parse(import.meta.env.VITE_INTERVIEW);  // ローカルの場合は環境変数からのデータに対しても画像URLを追加処理
      const PARSED_INTERVIEW_WITHURL = PARSED_INTERVIEW.map((interview) => {
        return { 
          ...interview, 
          imageUrl: fixtureImage(interview.image)  // 新しいプロパティとして imageUrl を追加
        };
      });
      setInterviews(PARSED_INTERVIEW_WITHURL);
    }

    setIsDoneFetchInterviews(true);  // 一度画像URLの取得が完了したことを示す
  }, [interviewsWithoutImage]);


  const items = [...(works || []), ...(interviews || [])];
  return <div className="works-exhibit">
    <ChapterCards id="works" cards={items.map(item=>({
      label:item.category || item.publication, title:item.title, text:item.description,
      image:item.imageUrl, href:item.href,
    }))}/>
    <aside className="work-notice" aria-label="掲載実績について">
      <strong>掲載実績について</strong>
      <p>掲載実績は個人の活動であり、所属企業の事業とは無関係です。本活動について所属企業へ直接連絡することは固く禁じます。業務や活動に支障が生じた場合は、法的措置を含め厳正に対処します。 <a href="#contact">お問い合わせ</a></p>
    </aside>
  </div>;
}
